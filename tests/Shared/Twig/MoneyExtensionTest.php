<?php

declare(strict_types=1);

namespace App\Tests\Shared\Twig;

use App\Shared\Money\Money;
use App\Shared\Twig\MoneyExtension;
use PHPUnit\Framework\TestCase;

final class MoneyExtensionTest extends TestCase
{
    public function testFormatsEuros(): void
    {
        $ext = new MoneyExtension();

        self::assertSame("1\u{202F}234,50\u{00A0}€", $ext->format(Money::of('1234.5')));
        self::assertSame("0,00\u{00A0}€", $ext->format(Money::of('0')));
        self::assertSame("−12,00\u{00A0}€", $ext->format(Money::of('-12')));
        self::assertSame('—', $ext->format(null));
    }
}
