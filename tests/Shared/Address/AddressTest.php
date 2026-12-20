<?php

declare(strict_types=1);

namespace App\Tests\Shared\Address;

use App\Shared\Address\Address;
use PHPUnit\Framework\TestCase;

final class AddressTest extends TestCase
{
    public function testEqualityIsStructural(): void
    {
        $a = new Address('12 rue de Rivoli', '75001', 'Paris', 'FR');
        $b = new Address('12 rue de Rivoli', '75001', 'Paris', 'FR');

        self::assertTrue($a->equals($b));
    }

    public function testEmptyFieldThrows(): void
    {
        $this->expectException(\InvalidArgumentException::class);
        new Address('', '75001', 'Paris', 'FR');
    }
}
