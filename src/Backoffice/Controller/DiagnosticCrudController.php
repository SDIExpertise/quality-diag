<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Repository\DiagnosticRepository;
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
final class DiagnosticCrudController extends AbstractCrudController
{
    public function __construct(
        private readonly DiagnosticRepository $diagnosticRepository,
        private readonly ClockInterface $clock,
        private readonly AdminUrlGenerator $adminUrlGenerator,
    ) {}

    public static function getEntityFqcn(): string
    {
        return Diagnostic::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Diagnostic')
            ->setEntityLabelInPlural('Diagnostics')
            ->setDefaultSort(['name' => 'ASC'])
            ->setSearchFields(['reference', 'name'])
            ->showEntityActionsInlined();
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('reference', 'Référence');
        yield TextField::new('name', 'Nom');
        yield TextField::new('category', 'Catégorie')
            ->formatValue(fn ($v) => $v?->value);
        yield IntegerField::new('durationMinutes', 'Durée (min)');
        yield BooleanField::new('active', 'Actif')
            ->renderAsSwitch(false);
        yield TextareaField::new('description', 'Description')->onlyOnDetail();
        yield DateTimeField::new('updatedAt', 'Modifié le')
            ->setFormat('dd/MM/yyyy HH:mm')
            ->onlyOnIndex();
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters
            ->add(BooleanFilter::new('active', 'Actif'));
    }

    public function configureActions(Actions $actions): Actions
    {
        $activateAction = Action::new('activateDiagnostic', 'Activer', 'fa fa-toggle-on')
            ->linkToCrudAction('activateDiagnostic')
            ->displayIf(static fn (Diagnostic $d) => !$d->isActive())
            ->addCssClass('btn btn-sm btn-success');

        $deactivateAction = Action::new('deactivateDiagnostic', 'Désactiver', 'fa fa-toggle-off')
            ->linkToCrudAction('deactivateDiagnostic')
            ->displayIf(static fn (Diagnostic $d) => $d->isActive())
            ->addCssClass('btn btn-sm btn-warning');

        return $actions
            ->add(Crud::PAGE_INDEX, $activateAction)
            ->add(Crud::PAGE_INDEX, $deactivateAction)
            ->add(Crud::PAGE_DETAIL, $activateAction)
            ->add(Crud::PAGE_DETAIL, $deactivateAction)
            ->disable(Action::NEW, Action::EDIT, Action::DELETE);
    }

    #[AdminRoute('/diagnostic/{entityId}/activate', name: 'diagnostic_activate')]
    public function activateDiagnostic(AdminContext $context): Response
    {
        /** @var Diagnostic $diagnostic */
        $diagnostic = $context->getEntity()->getInstance();
        $diagnostic->activate($this->clock->now());
        $this->diagnosticRepository->getEntityManager()->flush();
        $this->addFlash('success', sprintf('Diagnostic "%s" activé.', $diagnostic->name()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/diagnostic/{entityId}/deactivate', name: 'diagnostic_deactivate')]
    public function deactivateDiagnostic(AdminContext $context): Response
    {
        /** @var Diagnostic $diagnostic */
        $diagnostic = $context->getEntity()->getInstance();
        $diagnostic->deactivate($this->clock->now());
        $this->diagnosticRepository->getEntityManager()->flush();
        $this->addFlash('success', sprintf('Diagnostic "%s" désactivé.', $diagnostic->name()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }
}
