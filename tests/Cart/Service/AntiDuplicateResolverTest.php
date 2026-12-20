<?php

declare(strict_types=1);

namespace App\Tests\Cart\Service;

use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;
use App\Cart\Service\AntiDuplicateResolver;
use App\Shared\Money\Money;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class AntiDuplicateResolverTest extends TestCase
{
    public function testRemovesUnitLineWhenDiagnosticIsInPackage(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $diag = new Ulid();
        $package = new Ulid();

        $cart->addItem(new CartItem(
            cart: $cart,
            diagnosticId: $diag,
            sourceType: CartItemSource::UNIT,
            label: 'DPE unité',
            quantity: 1,
            unitPrice: Money::of('120.00'),
            discount: Money::of('0'),
            total: Money::of('120.00'),
        ));
        $cart->addItem(new CartItem(
            cart: $cart,
            diagnosticId: $diag,
            sourceType: CartItemSource::PACKAGE,
            label: 'Pack · DPE',
            quantity: 1,
            unitPrice: Money::of('100.00'),
            discount: Money::of('0'),
            total: Money::of('100.00'),
            packageId: $package,
        ));

        $resolver = new AntiDuplicateResolver();
        $removed = $resolver->resolve($cart);

        self::assertCount(1, $removed);
        self::assertCount(1, $cart->items());
        self::assertSame(CartItemSource::PACKAGE, $cart->items()->first()->sourceType());
    }

    public function testKeepsUnitWhenNoPackageOverlaps(): void
    {
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $cart->addItem(new CartItem(
            cart: $cart,
            diagnosticId: new Ulid(),
            sourceType: CartItemSource::UNIT,
            label: 'Amiante',
            quantity: 1,
            unitPrice: Money::of('80.00'),
            discount: Money::of('0'),
            total: Money::of('80.00'),
        ));
        $cart->addItem(new CartItem(
            cart: $cart,
            diagnosticId: new Ulid(),
            sourceType: CartItemSource::PACKAGE,
            label: 'Pack · DPE',
            quantity: 1,
            unitPrice: Money::of('100.00'),
            discount: Money::of('0'),
            total: Money::of('100.00'),
            packageId: new Ulid(),
        ));

        $removed = (new AntiDuplicateResolver())->resolve($cart);

        self::assertSame([], $removed);
        self::assertCount(2, $cart->items());
    }

    public function testRule5_6IsGenericNotDpeOnly(): void
    {
        // PRD §5.6 — the fusion applies to ANY diagnostic, DPE is only an example.
        $cart = new Cart(new \DateTimeImmutable('2026-01-01'));
        $amianteId = new Ulid();
        $packageId = new Ulid();

        $cart->addItem(new CartItem(
            cart: $cart,
            diagnosticId: $amianteId,
            sourceType: CartItemSource::UNIT,
            label: 'Amiante unité',
            quantity: 2,
            unitPrice: Money::of('80.00'),
            discount: Money::of('0'),
            total: Money::of('160.00'),
        ));
        $cart->addItem(new CartItem(
            cart: $cart,
            diagnosticId: $amianteId,
            sourceType: CartItemSource::PACKAGE,
            label: 'Pack maison · Amiante',
            quantity: 1,
            unitPrice: Money::of('70.00'),
            discount: Money::of('0'),
            total: Money::of('70.00'),
            packageId: $packageId,
        ));

        $removed = (new AntiDuplicateResolver())->resolve($cart);

        self::assertCount(1, $removed);
        self::assertSame(CartItemSource::UNIT, $removed[0]->sourceType());
        self::assertCount(1, $cart->items());
    }
}
