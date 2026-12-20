<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Package\Entity\DiagnosticPackage;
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
            ->formatValue(fn ($v) => $v?->value);
        yield IntegerField::new('priority', 'Priorité');
        yield BooleanField::new('active', 'Actif')
            ->renderAsSwitch(false);
        yield DateTimeField::new('validFrom', 'Valide du')
            ->setFormat('dd/MM/yyyy')
            ->onlyOnIndex();
        yield DateTimeField::new('validTo', 'Valide au')
            ->setFormat('dd/MM/yyyy')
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
}
