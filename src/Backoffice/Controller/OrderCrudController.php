<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Order\Ademe\AdemeConsentService;
use App\Order\Entity\Order;
use App\Order\Enum\OrderStatus;
use App\Order\Workflow\OrderWorkflow;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Context\AdminContext;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\Field;
use EasyCorp\Bundle\EasyAdminBundle\Field\IdField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\ChoiceFilter;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminRoute;
use EasyCorp\Bundle\EasyAdminBundle\Router\AdminUrlGenerator;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class OrderCrudController extends AbstractCrudController
{
    public function __construct(
        private readonly OrderWorkflow $orderWorkflow,
        private readonly AdminUrlGenerator $adminUrlGenerator,
        private readonly AdemeConsentService $ademeConsent,
    ) {}

    public static function getEntityFqcn(): string
    {
        return Order::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Commande')
            ->setEntityLabelInPlural('Commandes')
            ->setDefaultSort(['createdAt' => 'DESC'])
            ->setSearchFields(['reference'])
            ->showEntityActionsInlined();
    }

    public function configureFields(string $pageName): iterable
    {
        yield IdField::new('id')->onlyOnDetail();
        yield TextField::new('reference', 'Référence');
        yield TextField::new('status', 'Statut')
            ->formatValue(fn (OrderStatus $v) => $v->value);
        yield TextField::new('paymentStatus', 'Paiement')
            ->formatValue(fn ($v) => $v->value);
        yield TextField::new('total', 'Total TTC')
            ->formatValue(fn ($v, Order $o) => number_format((float) $o->total()->amount, 2, ',', ' ') . ' ' . $o->currency()->code);
        yield Field::new('ademeConsent', 'ADEME')
            ->formatValue(fn ($v, Order $o) => match ($o->ademeConsent()) {
                true => 'Accepté',
                false => 'Refusé',
                null => $o->requiresAdemeConsent() ? 'En attente' : '—',
            });
        yield DateTimeField::new('createdAt', 'Créée le')
            ->setFormat('dd/MM/yyyy HH:mm');
    }

    public function configureFilters(Filters $filters): Filters
    {
        $statuses = array_combine(
            array_map(fn (OrderStatus $s) => $s->value, OrderStatus::cases()),
            array_map(fn (OrderStatus $s) => $s->value, OrderStatus::cases()),
        );

        return $filters->add(
            ChoiceFilter::new('status', 'Statut')->setChoices($statuses)
        );
    }

    public function configureActions(Actions $actions): Actions
    {
        $confirmAction = Action::new('confirmOrder', 'Confirmer', 'fa fa-check')
            ->linkToCrudAction('confirmOrder')
            ->displayIf(static fn (Order $o) => in_array(
                $o->status(),
                [OrderStatus::DRAFT, OrderStatus::PENDING_CONFIRMATION, OrderStatus::PENDING_PAYMENT],
                true
            ))
            ->addCssClass('btn btn-sm btn-success');

        $cancelAction = Action::new('cancelOrder', 'Annuler', 'fa fa-ban')
            ->linkToCrudAction('cancelOrder')
            ->displayIf(static fn (Order $o) => !$o->status()->isTerminal())
            ->addCssClass('btn btn-sm btn-danger');

        $ademePdfAction = Action::new('downloadAdemePdf', 'PDF ADEME', 'fa fa-file-signature')
            ->linkToCrudAction('downloadAdemePdf')
            ->displayIf(static fn (Order $o) => $o->hasAdemeConsentAnswer());

        return $actions
            ->add(Crud::PAGE_INDEX, $confirmAction)
            ->add(Crud::PAGE_INDEX, $cancelAction)
            ->add(Crud::PAGE_INDEX, $ademePdfAction)
            ->add(Crud::PAGE_DETAIL, $confirmAction)
            ->add(Crud::PAGE_DETAIL, $cancelAction)
            ->add(Crud::PAGE_DETAIL, $ademePdfAction)
            ->disable(Action::NEW, Action::EDIT, Action::DELETE);
    }

    #[AdminRoute('/order/{entityId}/confirm', name: 'order_confirm')]
    public function confirmOrder(AdminContext $context): Response
    {
        /** @var Order $order */
        $order = $context->getEntity()->getInstance();

        if ($this->orderWorkflow->can($order, 'confirm')) {
            $this->orderWorkflow->confirm($order);
            $this->addFlash('success', sprintf('Commande %s confirmée.', $order->reference()));
        } else {
            $this->addFlash('warning', sprintf('Commande %s : transition "confirm" impossible depuis "%s".', $order->reference(), $order->status()->value));
        }

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/order/{entityId}/cancel', name: 'order_cancel')]
    public function cancelOrder(AdminContext $context): Response
    {
        /** @var Order $order */
        $order = $context->getEntity()->getInstance();

        if ($this->orderWorkflow->can($order, 'cancel')) {
            $this->orderWorkflow->cancel($order);
            $this->addFlash('success', sprintf('Commande %s annulée.', $order->reference()));
        } else {
            $this->addFlash('warning', sprintf('Commande %s : transition "cancel" impossible depuis "%s".', $order->reference(), $order->status()->value));
        }

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/order/{entityId}/ademe-pdf', name: 'order_ademe_pdf')]
    public function downloadAdemePdf(AdminContext $context): Response
    {
        /** @var Order $order */
        $order = $context->getEntity()->getInstance();
        $pdfData = $this->ademeConsent->pdfFor($order);
        if (null === $pdfData) {
            throw $this->createNotFoundException('Aucun consentement ADEME enregistré pour cette commande.');
        }

        return new Response($pdfData[0], Response::HTTP_OK, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => sprintf('attachment; filename="%s"', $pdfData[1]),
        ]);
    }
}
