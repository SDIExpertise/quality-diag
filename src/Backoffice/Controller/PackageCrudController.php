<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Diagnostic\Repository\DiagnosticRepository;
use App\Package\Entity\DiagnosticPackage;
use App\Package\Enum\PackagePricingMode;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Shared\Clock\ClockInterface;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Context\AdminContext;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IntegerField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\BooleanFilter;
use EasyCorp\Bundle\EasyAdminBundle\Filter\ChoiceFilter;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminRoute;
use EasyCorp\Bundle\EasyAdminBundle\Router\AdminUrlGenerator;
use Symfony\Component\HttpFoundation\Response;

use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class PackageCrudController extends AbstractCrudController
{
    public function __construct(
        private readonly DiagnosticPackageRepository $packageRepository,
        private readonly DiagnosticRepository $diagnosticRepository,
        private readonly ClockInterface $clock,
        private readonly AdminUrlGenerator $adminUrlGenerator,
    ) {}

    public static function getEntityFqcn(): string
    {
        return DiagnosticPackage::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Pack')
            ->setEntityLabelInPlural('Packs')
            ->setDefaultSort(['priority' => 'ASC', 'name' => 'ASC'])
            ->setSearchFields(['name'])
            ->showEntityActionsInlined();
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('name', 'Nom');
        yield TextField::new('projectType', 'Projet')
            ->formatValue(fn ($v) => $v?->label());
        yield TextField::new('pricingMode', 'Tarification')
            ->formatValue(fn ($v) => match ($v) {
                PackagePricingMode::FIXED => 'Prix fixe',
                PackagePricingMode::SUM_WITH_DISCOUNT => 'Somme avec remise',
                default => (string) $v?->value,
            });
        // "description" is a string — used as scalar vehicle for the computed Remise column.
        // formatValue ignores the description and reads discountRules from the entity.
        yield TextField::new('description', 'Remise')
            ->formatValue(fn ($v, $entity) => $this->buildDiscountLabel($entity instanceof DiagnosticPackage ? $entity->discountRules() : []))
            ->onlyOnIndex();
        yield TextField::new('id', 'Diagnostics inclus')
            ->formatValue(fn ($v, $package) => $this->buildDiagnosticsLabel($package))
            ->onlyOnIndex();
        yield IntegerField::new('priority', 'Priorité');
        yield BooleanField::new('active', 'Actif');
        yield TextField::new('validFrom', 'Valide du')
            ->formatValue(fn ($v) => $v instanceof \DateTimeImmutable ? $v->format('d/m/Y') : '—')
            ->onlyOnIndex();
        yield TextField::new('validTo', 'Valide au')
            ->formatValue(fn ($v) => $v instanceof \DateTimeImmutable ? $v->format('d/m/Y') : '—')
            ->onlyOnIndex();
        yield TextareaField::new('description', 'Description')->onlyOnDetail();
        yield DateTimeField::new('updatedAt', 'Modifié le')
            ->setFormat('dd/MM/yyyy HH:mm')
            ->onlyOnDetail();
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters
            ->add(BooleanFilter::new('active', 'Actif'));
    }

    public function configureActions(Actions $actions): Actions
    {
        $activateAction = Action::new('activatePackage', 'Activer', 'fa fa-toggle-on')
            ->linkToCrudAction('activatePackage')
            ->displayIf(static fn (DiagnosticPackage $p) => !$p->isActive())
            ->addCssClass('btn btn-sm btn-success');

        $deactivateAction = Action::new('deactivatePackage', 'Désactiver', 'fa fa-toggle-off')
            ->linkToCrudAction('deactivatePackage')
            ->displayIf(static fn (DiagnosticPackage $p) => $p->isActive())
            ->addCssClass('btn btn-sm btn-warning');

        return $actions
            ->add(Crud::PAGE_INDEX, $activateAction)
            ->add(Crud::PAGE_INDEX, $deactivateAction)
            ->add(Crud::PAGE_DETAIL, $activateAction)
            ->add(Crud::PAGE_DETAIL, $deactivateAction)
            ->disable(Action::NEW, Action::EDIT, Action::DELETE);
    }

    #[AdminRoute('/package/{entityId}/activate', name: 'package_activate')]
    public function activatePackage(AdminContext $context): Response
    {
        /** @var DiagnosticPackage $package */
        $package = $context->getEntity()->getInstance();
        $package->activate($this->clock->now());
        $this->packageRepository->getEntityManager()->flush();
        $this->addFlash('success', sprintf('Pack "%s" activé.', $package->name()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/package/{entityId}/deactivate', name: 'package_deactivate')]
    public function deactivatePackage(AdminContext $context): Response
    {
        /** @var DiagnosticPackage $package */
        $package = $context->getEntity()->getInstance();
        $package->deactivate($this->clock->now());
        $this->packageRepository->getEntityManager()->flush();
        $this->addFlash('success', sprintf('Pack "%s" désactivé.', $package->name()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    private function buildDiagnosticsLabel(mixed $package): string
    {
        if (!$package instanceof DiagnosticPackage) {
            return '—';
        }

        $names = [];
        foreach ($package->items() as $item) {
            $diagnostic = $this->diagnosticRepository->find($item->diagnosticId());
            if ($diagnostic !== null) {
                $names[] = $diagnostic->reference() ?? $diagnostic->name();
            }
        }

        return [] === $names ? '—' : implode(', ', $names);
    }

    /** @param array<string, mixed> $rules */
    private function buildDiscountLabel(array $rules): string
    {
        if ([] === $rules) {
            return '—';
        }

        if (isset($rules['type'], $rules['value'])) {
            return match ($rules['type']) {
                'percent' => sprintf('-%s %%', $rules['value']),
                'amount' => sprintf('-%s €', number_format((float) $rules['value'], 0, ',', ' ')),
                default => (string) $rules['value'],
            };
        }

        if (isset($rules['starting_price_ttc'])) {
            return sprintf('À partir de %s € TTC', number_format((float) $rules['starting_price_ttc'], 0, ',', ' '));
        }

        return '—';
    }
}
