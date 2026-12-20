<?php

declare(strict_types=1);

namespace App\Order\Service;

use App\Appointment\Repository\AppointmentRepository;
use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;
use App\Cart\Repository\CartRepository;
use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutState;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Order\Entity\Order;
use App\Order\Entity\OrderItem;
use App\Order\Enum\OrderItemSource;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Repository\OrderRepository;
use App\Shared\Clock\ClockInterface;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use Doctrine\ORM\EntityManagerInterface;

/**
 * OrderFactory (architecture 15.1, PRD §15.14-15.15).
 *
 * Crée une Order + ses OrderItem à partir d'une CheckoutSession validée :
 *  - snapshot complet des lignes (nom, référence, prix, remise, TVA, total) ;
 *  - snapshot du contexte tarifaire (version, totaux cart) ;
 *  - attache le rendez-vous tenu (CheckoutSession.heldAppointmentId) et le
 *    confirme quand la commande ne dépend plus d'un paiement en ligne.
 */
class OrderFactory
{
    private const VAT_RATE = '0.20';

    public function __construct(
        private readonly CartRepository $carts,
        private readonly DiagnosticRepository $diagnostics,
        private readonly AppointmentRepository $appointments,
        private readonly OrderReferenceGenerator $references,
        private readonly OrderRepository $orders,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
    ) {
    }

    public function createFromCheckoutSession(CheckoutSession $session, bool $paidOnline): Order
    {
        if (null === $session->projectId() || null === $session->propertyId()) {
            throw new \DomainException('CheckoutSession is missing project or property.');
        }

        $state = $session->state();
        if (!in_array($state, [
            CheckoutState::CUSTOMER_INFORMATION_COMPLETED,
            CheckoutState::PENDING_PAYMENT,
        ], true)) {
            throw new \DomainException(sprintf(
                'CheckoutSession %s is not ready for order creation (state=%s).',
                $session->id()->toRfc4122(),
                $state->value,
            ));
        }

        $cart = $this->carts->findByCheckoutSession($session->id());
        if (null === $cart) {
            throw new \DomainException('CheckoutSession has no attached cart.');
        }
        if ($cart->items()->isEmpty()) {
            throw new \DomainException('Cannot create an order from an empty cart.');
        }

        $now = $this->clock->now();
        $currency = $cart->currency();

        [$status, $paymentStatus, $confirmedAt] = $this->resolveInitialStatus($paidOnline, $now);

        $order = new Order(
            reference: $this->references->generate(),
            projectId: $session->projectId(),
            propertyId: $session->propertyId(),
            subtotal: $cart->subtotal(),
            discount: $cart->discount(),
            tax: $cart->tax(),
            total: $cart->total(),
            pricingSnapshot: $this->buildPricingSnapshot($session, $cart, $paidOnline),
            status: $status,
            paymentStatus: $paymentStatus,
            createdAt: $now,
            customer: $session->customer(),
            appointmentId: $session->heldAppointmentId(),
            confirmedAt: $confirmedAt,
        );

        foreach ($cart->items() as $cartItem) {
            $this->appendItem($order, $cartItem, $currency);
        }

        $this->orders->save($order);

        if (null !== $session->heldAppointmentId()) {
            $appointment = $this->appointments->findById($session->heldAppointmentId());
            if (null !== $appointment) {
                $appointment->attachOrder($order->id());
                if (!$paidOnline) {
                    $appointment->releaseHold();
                }
            }
        }

        $this->em->flush();

        return $order;
    }

    /**
     * @return array{0: OrderStatus, 1: OrderPaymentStatus, 2: ?\DateTimeImmutable}
     */
    private function resolveInitialStatus(bool $paidOnline, \DateTimeImmutable $now): array
    {
        if ($paidOnline) {
            return [OrderStatus::PENDING_PAYMENT, OrderPaymentStatus::PENDING, null];
        }

        return [OrderStatus::CONFIRMED, OrderPaymentStatus::PENDING, $now];
    }

    private function appendItem(Order $order, CartItem $cartItem, Currency $currency): void
    {
        $diagnostic = $this->diagnostics->find($cartItem->diagnosticId());
        $reference = $diagnostic?->reference() ?? '';

        $total = $cartItem->total();
        $vat = $this->extractVat($total);

        new OrderItem(
            order: $order,
            diagnosticId: $cartItem->diagnosticId(),
            sourceType: $cartItem->sourceType() === CartItemSource::PACKAGE
                ? OrderItemSource::PACKAGE
                : OrderItemSource::UNIT,
            reference: $reference,
            label: $cartItem->label(),
            quantity: $cartItem->quantity(),
            unitPrice: $cartItem->unitPrice(),
            discount: $cartItem->discount(),
            vatAmount: $vat,
            total: $total,
            packageId: $cartItem->packageId(),
            conditions: null,
        );
    }

    /**
     * Décompose la TVA d'un montant TTC au taux par défaut (0,20).
     * ht = total / 1.20 ; vat = total - ht.
     */
    private function extractVat(Money $totalTtc): Money
    {
        $divisor = bcadd('1', self::VAT_RATE, 10);
        $ht = bcdiv($totalTtc->amount, $divisor, 2);
        $vat = bcsub($totalTtc->amount, $ht, 2);

        return new Money($vat, $totalTtc->currency);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildPricingSnapshot(CheckoutSession $session, Cart $cart, bool $paidOnline): array
    {
        $lines = [];
        foreach ($cart->items() as $item) {
            $lines[] = [
                'diagnosticId' => $item->diagnosticId()->toRfc4122(),
                'packageId' => $item->packageId()?->toRfc4122(),
                'sourceType' => $item->sourceType()->value,
                'label' => $item->label(),
                'quantity' => $item->quantity(),
                'unitPrice' => $item->unitPrice()->amount,
                'discount' => $item->discount()->amount,
                'total' => $item->total()->amount,
            ];
        }

        return [
            'pricingVersion' => $session->pricingVersion(),
            'paymentMode' => $paidOnline ? 'online' : 'on_site',
            'currency' => $cart->currency()->code,
            'subtotal' => $cart->subtotal()->amount,
            'discount' => $cart->discount()->amount,
            'tax' => $cart->tax()->amount,
            'total' => $cart->total()->amount,
            'pricingStatus' => $cart->pricingStatus()->value,
            'vatRate' => self::VAT_RATE,
            'lines' => $lines,
        ];
    }
}
