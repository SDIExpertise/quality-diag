<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Qualification\Entity\QualificationRule;
use App\Qualification\Repository\QualificationRuleRepository;
use App\Shared\Clock\ClockInterface;
use EasyCorp\Bundle\EasyAdminBundle\Config\KeyValueStore;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Context\AdminContext;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Dto\EntityDto;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\CodeEditorField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IntegerField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\BooleanFilter;
use EasyCorp\Bundle\EasyAdminBundle\Filter\TextFilter;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminRoute;
use EasyCorp\Bundle\EasyAdminBundle\Router\AdminUrlGenerator;
use Symfony\Component\Form\CallbackTransformer;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\HttpFoundation\Response;

use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class QualificationCrudController extends AbstractCrudController
{
    public function __construct(
        private readonly QualificationRuleRepository $ruleRepository,
        private readonly ClockInterface $clock,
        private readonly AdminUrlGenerator $adminUrlGenerator,
    ) {}

    public static function getEntityFqcn(): string
    {
        return QualificationRule::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Règle de qualification')
            ->setEntityLabelInPlural('Règles de qualification')
            ->setDefaultSort(['priority' => 'ASC', 'diagnosticReference' => 'ASC'])
            ->setSearchFields(['name', 'diagnosticReference', 'sourceReference'])
            ->showEntityActionsInlined()
            ->setHelp(
                Crud::PAGE_INDEX,
                'Les conditions sont en JSON. Clés disponibles : project_types, property_types, construction_year_before, construction_year_from, surface_min, surface_max, department_codes.',
            );
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('diagnosticReference', 'Référence diagnostic');
        yield TextField::new('name', 'Nom');
        yield TextField::new('version', 'Version');
        yield IntegerField::new('priority', 'Priorité');
        yield BooleanField::new('active', 'Actif')->renderAsSwitch(false);
        yield DateField::new('effectiveFrom', 'Effectif depuis')->setFormat('dd/MM/yyyy');
        yield DateField::new('effectiveTo', 'Effectif jusqu\'au')->setFormat('dd/MM/yyyy');
        yield TextField::new('sourceReference', 'Référence réglementaire')->onlyOnDetail();
        yield TextareaField::new('description', 'Description')->onlyOnDetail();
        yield CodeEditorField::new('conditions', 'Conditions (JSON)')
            ->setLanguage('javascript')
            ->onlyOnForms()
            ->setHelp('Ex : {"project_types":["sale"],"construction_year_before":1949}');
        yield CodeEditorField::new('result', 'Résultat (JSON)')
            ->setLanguage('javascript')
            ->onlyOnForms()
            ->setHelp('Ex : {"recommendation":"applicable","note":"Obligatoire"}');
        yield TextField::new('recommendationLevel', 'Recommandation')
            ->formatValue(fn ($v) => $v?->label())
            ->onlyOnIndex();
        yield DateTimeField::new('updatedAt', 'Modifié le')
            ->setFormat('dd/MM/yyyy HH:mm')
            ->onlyOnIndex();
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters
            ->add(BooleanFilter::new('active', 'Actif'))
            ->add(TextFilter::new('diagnosticReference', 'Référence diagnostic'));
    }

    public function configureActions(Actions $actions): Actions
    {
        $activateAction = Action::new('activateRule', 'Activer', 'fa fa-toggle-on')
            ->linkToCrudAction('activateRule')
            ->displayIf(static fn (QualificationRule $r) => !$r->isActive())
            ->addCssClass('btn btn-sm btn-success');

        $deactivateAction = Action::new('deactivateRule', 'Désactiver', 'fa fa-toggle-off')
            ->linkToCrudAction('deactivateRule')
            ->displayIf(static fn (QualificationRule $r) => $r->isActive())
            ->addCssClass('btn btn-sm btn-warning');

        return $actions
            ->add(Crud::PAGE_INDEX, $activateAction)
            ->add(Crud::PAGE_INDEX, $deactivateAction)
            ->add(Crud::PAGE_DETAIL, $activateAction)
            ->add(Crud::PAGE_DETAIL, $deactivateAction);
    }

    public function createEditFormBuilder(EntityDto $entityDto, KeyValueStore $formOptions, AdminContext $context): FormBuilderInterface
    {
        $formBuilder = parent::createEditFormBuilder($entityDto, $formOptions, $context);

        $jsonTransformer = new CallbackTransformer(
            fn (mixed $v) => is_array($v) ? json_encode($v, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) : (string) $v,
            fn (mixed $v) => is_string($v) ? (json_decode($v, true) ?? []) : (array) $v,
        );

        $formBuilder->get('conditions')->addModelTransformer($jsonTransformer);
        $formBuilder->get('result')->addModelTransformer($jsonTransformer);

        return $formBuilder;
    }

    #[AdminRoute('/qualification/{entityId}/activate', name: 'qualification_activate')]
    public function activateRule(AdminContext $context): Response
    {
        /** @var QualificationRule $rule */
        $rule = $context->getEntity()->getInstance();
        $rule->activate($this->clock->now());
        $this->ruleRepository->getEntityManager()->flush();
        $this->addFlash('success', sprintf('Règle "%s" activée.', $rule->name()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/qualification/{entityId}/deactivate', name: 'qualification_deactivate')]
    public function deactivateRule(AdminContext $context): Response
    {
        /** @var QualificationRule $rule */
        $rule = $context->getEntity()->getInstance();
        $rule->deactivate($this->clock->now());
        $this->ruleRepository->getEntityManager()->flush();
        $this->addFlash('success', sprintf('Règle "%s" désactivée.', $rule->name()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }
}
