<?php

declare(strict_types=1);

namespace App\Tests\Cart\Entity;

use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;
use App\Pricing\Enum\PriceStatus;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class CartTest extends TestCase
{
    public function testFreshCartIsEmptyAndFinal(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        self::assertCount(0, $cart->items());
        self::assertSame('0.00', $cart->total()->amount);
        self::assertSame(PriceStatus::FINAL, $cart->pricingStatus());
        self::assertSame('EUR', $cart->currency()->code);
    }

    public function testUpdateTotalsRejectsCurrencyMismatch(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $usd = new Currency('USD');
        $this->expectException(\DomainException::class);
        $cart->updateTotals(
            Money::of('10.00', $usd),
            Money::of('0.00', $usd),
            Money::of('0.00', $usd),
            Money::of('10.00', $usd),
            PriceStatus::FINAL,
            new \DateTimeImmutable('2026-01-02'),
        );
    }

    public function testAddAndRemoveItem(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $item = new CartItem(
            cart: $cart,
            diagnosticId: new Ulid(),
            sourceType: CartItemSource::UNIT,
            label: 'DPE',
            quantity: 1,
            unitPrice: Money::of('120.00'),
            discount: Money::of('0'),
            total: Money::of('120.00'),
        );
        $cart->addItem($item);
        self::assertCount(1, $cart->items());
        $cart->removeItem($item);
        self::assertCount(0, $cart->items());
    }

    public function testAttachCheckoutSession(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        self::assertNull($cart->checkoutSessionId());
        $session = new \App\Checkout\Entity\CheckoutSession(
            tokenHash: 'abc',
            createdAt: new \DateTimeImmutable('2026-01-01'),
            expiresAt: new \DateTimeImmutable('2026-01-08'),
        );
        $cart->attachCheckoutSession($session);
        self::assertTrue($cart->checkoutSessionId()->equals($session->id()));
    }
}
