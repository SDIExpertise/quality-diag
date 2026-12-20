<?php

declare(strict_types=1);

namespace App\Order\Service;

use App\Order\Repository\OrderRepository;
use App\Shared\Clock\ClockInterface;

/**
 * Génère une référence de commande lisible et unique au niveau applicatif.
 *
 * Format : QD-YYYYMM-XXXXXX (base36 majuscule).
 * L'unicité stricte reste garantie par l'index unique SQL sur `order.reference`.
 */
final class OrderReferenceGenerator
{
    private const PREFIX = 'QD';
    private const MAX_ATTEMPTS = 8;

    public function __construct(
        private readonly ClockInterface $clock,
        private readonly OrderRepository $orders,
    ) {
    }

    public function generate(): string
    {
        $month = $this->clock->now()->format('Ym');

        for ($attempt = 0; $attempt < self::MAX_ATTEMPTS; $attempt++) {
            $suffix = strtoupper(base_convert(bin2hex(random_bytes(4)), 16, 36));
            $suffix = str_pad(substr($suffix, 0, 6), 6, '0', \STR_PAD_LEFT);
            $reference = sprintf('%s-%s-%s', self::PREFIX, $month, $suffix);

            if (null === $this->orders->findByReference($reference)) {
                return $reference;
            }
        }

        throw new \RuntimeException('Unable to generate a unique order reference.');
    }
}
