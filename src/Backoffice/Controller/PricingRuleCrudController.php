<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Diagnostic\Repository\DiagnosticRepository;
use App\Pricing\Entity\PricingRule;
use App\Pricing\Enum\CalculationType;
use App\Pricing\Repository\PricingRuleRepository;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminRoute;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Context\AdminContext;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\ChoiceField;
use EasyCorp\Bundle\EasyAdminBundle\Field\CodeEditorField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\BooleanFilter;
use EasyCorp\Bundle\EasyAdminBundle\Router\AdminUrlGenerator;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Uid\Ulid;

#[IsGranted('ROLE_ADMIN')]
final class PricingRuleCrudController extends AbstractCrudController
{
    public function __construct(
        private readonly PricingRuleRepository $pricingRuleRepository,
        private readonly DiagnosticRepository $diagnosticRepository,
        private readonly AdminUrlGenerator $adminUrlGenerator,
    ) {}

    public static function getEntityFqcn(): string
    {
        return PricingRule::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Règle tarifaire')
            ->setEntityLabelInPlural('Règles tarifaires')
            ->setDefaultSort(['effectiveFrom' => 'DESC'])
            ->setSearchFields(['version'])
            ->showEntityActionsInlined();
    }

    public function configureFields(string $pageName): iterable
    {
        $isForm = in_array($pageName, [Crud::PAGE_NEW, Crud::PAGE_EDIT], true);

        yield TextField::new('version', 'Version')
            ->setHelp($isForm ? 'Ex: 2026-v1' : '');

        if ($isForm) {
            yield ChoiceField::new('diagnosticIdString', 'Diagnostic')
                ->setChoices($this->buildDiagnosticChoices());
        } else {
            yield TextField::new('diagnosticId', 'Diagnostic')
                ->formatValue(fn ($v) => $this->resolveDiagnosticName($v));
        }

        if ($isForm) {
            yield ChoiceField::new('calculationType', 'Type de calcul')
                ->setChoices([
                    'Prix fixe'           => CalculationType::FLAT,
                    'Par tranche surface' => CalculationType::PER_SURFACE_BRACKET,
                    'Prix au lot'         => CalculationType::PER_LOT,
                ]);
        } else {
            yield TextField::new('calculationType', 'Type de calcul')
                ->formatValue(fn ($v) => match ($v) {
                    CalculationType::FLAT               => 'Prix fixe',
                    CalculationType::PER_SURFACE_BRACKET => 'Par tranche de surface',
                    CalculationType::PER_LOT            => 'Prix au lot',
                    default                             => (string) $v?->value,
                });
        }

        // Tariff summary on index only
        if (!$isForm) {
            yield TextField::new('version', 'Tarif')
                ->formatValue(fn ($v, $entity) => $this->buildTariffSummary($entity))
                ->onlyOnIndex();
        }

        yield BooleanField::new('active', 'Actif');

        yield DateTimeField::new('effectiveFrom', 'Effectif du')
            ->setFormat('dd/MM/yyyy');

        if ($isForm) {
            yield DateTimeField::new('effectiveTo', 'Effectif au (optionnel)')
                ->setRequired(false);
        } else {
            yield TextField::new('effectiveTo', 'Effectif au')
                ->formatValue(fn ($v) => $v instanceof \DateTimeImmutable ? $v->format('d/m/Y') : '—');
        }

        yield CodeEditorField::new('parametersJson', 'Paramètres JSON')
            ->setLanguage('javascript')
            ->setHelp($isForm ? 'JSON — ex: {"amount": "95.00"} ou {"brackets": [...]}' : '')
            ->hideOnIndex();

        yield CodeEditorField::new('conditionsJson', 'Conditions JSON')
            ->setLanguage('javascript')
            ->setHelp($isForm ? 'Laisser [] pour aucune condition' : '')
            ->hideOnIndex();
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters->add(BooleanFilter::new('active', 'Actif'));
    }

    public function configureActions(Actions $actions): Actions
    {
        $deactivateAction = Action::new('deactivatePricingRule', 'Désactiver', 'fa fa-ban')
            ->linkToCrudAction('deactivatePricingRule')
            ->displayIf(static fn (PricingRule $r) => $r->isActive())
            ->addCssClass('btn btn-sm btn-warning');

        return $actions
            ->add(Crud::PAGE_INDEX, $deactivateAction)
            ->add(Crud::PAGE_DETAIL, $deactivateAction)
            ->disable(Action::DELETE);
    }

    public function createEntity(string $entityFqcn): PricingRule
    {
        $diagnostics = $this->diagnosticRepository->findAll();
        $defaultId = $diagnostics !== [] ? $diagnostics[0]->id() : new Ulid();

        return new PricingRule(
            version: '1.0',
            diagnosticId: $defaultId,
            calculationType: CalculationType::FLAT,
            parameters: ['amount' => '0.00'],
            effectiveFrom: new \DateTimeImmutable(),
        );
    }

    #[AdminRoute('/pricing-rule/{entityId}/deactivate', name: 'pricing_rule_deactivate')]
    public function deactivatePricingRule(AdminContext $context): Response
    {
        /** @var PricingRule $rule */
        $rule = $context->getEntity()->getInstance();
        $rule->deactivate();
        $this->pricingRuleRepository->getEntityManager()->flush();
        $this->addFlash('success', sprintf('Règle tarifaire version "%s" désactivée.', $rule->version()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    /** @return array<string, string> label => ulid string */
    private function buildDiagnosticChoices(): array
    {
        $choices = [];
        foreach ($this->diagnosticRepository->findAll() as $d) {
            $choices[$d->name()] = (string) $d->id();
        }
        asort($choices);

        return $choices;
    }

    private function resolveDiagnosticName(mixed $diagnosticId): string
    {
        if (!$diagnosticId instanceof Ulid) {
            return (string) $diagnosticId;
        }
        $diagnostic = $this->diagnosticRepository->find($diagnosticId);

        return $diagnostic ? $diagnostic->name() : $diagnosticId->toBase32();
    }

    private function buildTariffSummary(mixed $entity): string
    {
        if (!$entity instanceof PricingRule) {
            return '—';
        }

        $params = $entity->parameters();

        return match ($entity->calculationType()) {
            CalculationType::FLAT => isset($params['amount'])
                ? sprintf('Forfait : %s €', number_format((float) $params['amount'], 0, ',', ' '))
                : '—',
            CalculationType::PER_SURFACE_BRACKET => $this->buildBracketSummary($params['brackets'] ?? []),
            CalculationType::PER_LOT => isset($params['base'], $params['perLot'])
                ? sprintf('Base %s € + %s €/lot', number_format((float) $params['base'], 0, ',', ' '), number_format((float) $params['perLot'], 0, ',', ' '))
                : '—',
        };
    }

    /** @param array<int, array<string, mixed>> $brackets */
    private function buildBracketSummary(array $brackets): string
    {
        if ([] === $brackets) {
            return '—';
        }

        $amounts = array_map(fn ($b) => (float) ($b['amount'] ?? 0), $brackets);
        $min = min($amounts);
        $max = max($amounts);
        $count = count($brackets);

        if ($min === $max) {
            return sprintf('%s € (%d tranche%s)', number_format($min, 0, ',', ' '), $count, $count > 1 ? 's' : '');
        }

        return sprintf(
            'De %s € à %s € (%d tranches)',
            number_format($min, 0, ',', ' '),
            number_format($max, 0, ',', ' '),
            $count
        );
    }
}
