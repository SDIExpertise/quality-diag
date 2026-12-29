<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Backoffice\Form\QualificationConditionsType;
use App\Project\Enum\ProjectType;
use App\Property\Enum\PropertyType;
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
use EasyCorp\Bundle\EasyAdminBundle\Field\FormField;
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
            ->showEntityActionsInlined();
    }

    public function configureFields(string $pageName): iterable
    {
        // Index columns — fewer columns to avoid truncated action buttons
        yield TextField::new('diagnosticReference', 'Référence');
        // "name" is a string — used as scalar vehicle for the computed Conditions summary column.
        // formatValue ignores the name string and reads conditions from the entity.
        yield TextField::new('name', 'Conditions')
            ->formatValue(fn ($v, $entity) => $this->buildConditionSummary($entity))
            ->onlyOnIndex();
        yield TextField::new('name', 'Nom')->onlyOnDetail();
        yield TextField::new('recommendationLevel', 'Résultat')
            ->formatValue(fn ($v) => $v?->label())
            ->onlyOnIndex();
        yield BooleanField::new('active', 'Actif');
        yield DateField::new('effectiveFrom', 'Effectif depuis')
            ->setFormat('dd/MM/yyyy');
        yield TextField::new('effectiveTo', 'Effectif au')
            ->formatValue(fn ($v) => $v instanceof \DateTimeImmutable ? $v->format('d/m/Y') : '—');

        // Detail-only fields
        yield TextField::new('version', 'Version')->onlyOnDetail();
        yield TextField::new('priority', 'Priorité')->onlyOnDetail();
        yield TextField::new('sourceReference', 'Référence réglementaire')->onlyOnDetail();
        yield TextareaField::new('description', 'Description')->onlyOnDetail();
        yield DateTimeField::new('updatedAt', 'Modifié le')
            ->setFormat('dd/MM/yyyy HH:mm')
            ->onlyOnDetail();

        // Form fields — visual builder for conditions, JSON for result
        yield FormField::addFieldset('Conditions d\'application')->onlyOnForms();
        yield TextField::new('conditions', 'Conditions')
            ->setFormType(QualificationConditionsType::class)
            ->onlyOnForms();
        yield FormField::addFieldset('Résultat')->onlyOnForms();
        yield CodeEditorField::new('result', 'Résultat (JSON)')
            ->setLanguage('javascript')
            ->onlyOnForms()
            ->setHelp('Ex : {"recommendation":"applicable","note":"Obligatoire"}');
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

        // "result" stays as JSON editor — apply transformer
        $formBuilder->get('result')->addModelTransformer($jsonTransformer);

        // "conditions" uses the visual form type — QualificationConditionsType handles its own transformation

        return $formBuilder;
    }

    private function buildConditionSummary(mixed $entity): string
    {
        if (!$entity instanceof QualificationRule) {
            return '—';
        }

        $conditions = $entity->conditions();
        $parts = [];

        // Project types
        $projectTypes = $conditions['project_types'] ?? [];
        if ([] !== $projectTypes) {
            $labels = array_map(
                fn (string $v) => ProjectType::tryFrom($v)?->label() ?? $v,
                $projectTypes
            );
            $parts[] = implode(' / ', $labels);
        } else {
            $parts[] = 'Tout projet';
        }

        // Property types
        $propertyTypes = $conditions['property_types'] ?? [];
        if ([] !== $propertyTypes) {
            $labels = array_map(
                fn (string $v) => PropertyType::tryFrom($v)?->label() ?? $v,
                $propertyTypes
            );
            $parts[] = implode(' / ', $labels);
        } else {
            $parts[] = 'Tout bien';
        }

        // Construction year
        if (isset($conditions['construction_year_before'])) {
            $parts[] = sprintf('Avant %d', $conditions['construction_year_before']);
        } elseif (isset($conditions['construction_year_from'])) {
            $parts[] = sprintf('Depuis %d', $conditions['construction_year_from']);
        }

        // Surface
        if (isset($conditions['surface_min']) && isset($conditions['surface_max'])) {
            $parts[] = sprintf('%d–%d m²', $conditions['surface_min'], $conditions['surface_max']);
        } elseif (isset($conditions['surface_min'])) {
            $parts[] = sprintf('>%d m²', $conditions['surface_min']);
        } elseif (isset($conditions['surface_max'])) {
            $parts[] = sprintf('<%d m²', $conditions['surface_max']);
        }

        return implode(' • ', $parts);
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
