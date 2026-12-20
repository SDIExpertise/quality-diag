<?php

declare(strict_types=1);

namespace App\Tests\Cart\Entity;

use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class CartItemTest extends TestCase
{
    public function testUnitItemRejectsPackageId(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $this->expectException(\InvalidArgumentException::class);
        new CartItem(
            cart: $cart,
            diagnosticId: new Ulid(),
            sourceType: CartItemSource::UNIT,
            label: 'DPE',
            quantity: 1,
            unitPrice: Money::of('120.00'),
            discount: Money::of('0'),
            total: Money::of('120.00'),
            packageId: new Ulid(),
        );
    }

    public function testPackageItemRequiresPackageId(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $this->expectException(\InvalidArgumentException::class);
        new CartItem(
            cart: $cart,
            diagnosticId: new Ulid(),
            sourceType: CartItemSource::PACKAGE,
            label: 'Pack · DPE',
            quantity: 1,
            unitPrice: Money::of('120.00'),
            discount: Money::of('0'),
            total: Money::of('120.00'),
        );
    }

    public function testQuantityMustBePositive(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $this->expectException(\InvalidArgumentException::class);
        new CartItem(
            cart: $cart,
            diagnosticId: new Ulid(),
            sourceType: CartItemSource::UNIT,
            label: 'DPE',
            quantity: 0,
            unitPrice: Money::of('120.00'),
            discount: Money::of('0'),
            total: Money::of('0.00'),
        );
    }

    public function testCurrenciesMustMatch(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $this->expectException(\DomainException::class);
        new CartItem(
            cart: $cart,
            diagnosticId: new Ulid(),
            sourceType: CartItemSource::UNIT,
            label: 'DPE',
            quantity: 1,
            unitPrice: new Money('100.00', new Currency('EUR')),
            discount: new Money('0.00', new Currency('USD')),
            total: Money::of('100.00'),
        );
    }

    public function testUpdatePricing(): void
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
        $item->updatePricing(Money::of('130.00'), Money::of('0'), Money::of('260.00'), 2);
        self::assertSame(2, $item->quantity());
        self::assertSame('130.00', $item->unitPrice()->amount);
        self::assertSame('260.00', $item->total()->amount);
    }
}
