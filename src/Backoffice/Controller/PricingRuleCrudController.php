<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Diagnostic\Repository\DiagnosticRepository;
use App\Pricing\Entity\PricingRule;
use App\Pricing\Repository\PricingRuleRepository;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Context\AdminContext;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\CodeEditorField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\BooleanFilter;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminRoute;
use EasyCorp\Bundle\EasyAdminBundle\Router\AdminUrlGenerator;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Uid\Ulid;

use Symfony\Component\Security\Http\Attribute\IsGranted;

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
        yield TextField::new('version', 'Version');
        yield TextField::new('diagnosticId', 'Diagnostic')
            ->formatValue(fn ($v) => $this->resolveDiagnosticName($v));
        yield TextField::new('calculationType', 'Type de calcul')
            ->formatValue(fn ($v) => $v?->value);
        yield BooleanField::new('active', 'Actif')
            ->renderAsSwitch(false);
        yield DateTimeField::new('effectiveFrom', 'Effectif du')
            ->setFormat('dd/MM/yyyy');
        yield DateTimeField::new('effectiveTo', 'Effectif au')
            ->setFormat('dd/MM/yyyy');
        yield CodeEditorField::new('parameters', 'Paramètres JSON')
            ->setLanguage('javascript')
            ->formatValue(fn ($v) => json_encode($v, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE))
            ->onlyOnDetail();
        yield CodeEditorField::new('conditions', 'Conditions JSON')
            ->setLanguage('javascript')
            ->formatValue(fn ($v) => json_encode($v, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE))
            ->onlyOnDetail();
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
            ->disable(Action::NEW, Action::EDIT, Action::DELETE);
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

    private function resolveDiagnosticName(mixed $diagnosticId): string
    {
        if (!$diagnosticId instanceof Ulid) {
            return (string) $diagnosticId;
        }
        $diagnostic = $this->diagnosticRepository->find($diagnosticId);

        return $diagnostic ? $diagnostic->name() : $diagnosticId->toBase32();
    }
}
