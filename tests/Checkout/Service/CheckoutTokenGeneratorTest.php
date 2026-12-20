<?php

declare(strict_types=1);

namespace App\Tests\Checkout\Service;

use App\Checkout\Service\CheckoutTokenGenerator;
use PHPUnit\Framework\TestCase;

final class CheckoutTokenGeneratorTest extends TestCase
{
    public function testGenerateProducesClearAndHash(): void
    {
        $gen = new CheckoutTokenGenerator();
        $token = $gen->generate();

        self::assertArrayHasKey('clear', $token);
        self::assertArrayHasKey('hash', $token);
        self::assertSame(64, strlen($token['clear'])); // 32 bytes hex
        self::assertSame(64, strlen($token['hash']));  // sha256 hex
        self::assertNotSame($token['clear'], $token['hash']);
        self::assertSame($token['hash'], $gen->hash($token['clear']));
    }

    public function testHashIsDeterministic(): void
    {
        $gen = new CheckoutTokenGenerator();
        self::assertSame($gen->hash('foo'), $gen->hash('foo'));
        self::assertNotSame($gen->hash('foo'), $gen->hash('bar'));
    }

    public function testGenerateIsNonDeterministic(): void
    {
        $gen = new CheckoutTokenGenerator();
        self::assertNotSame($gen->generate()['clear'], $gen->generate()['clear']);
    }
}
