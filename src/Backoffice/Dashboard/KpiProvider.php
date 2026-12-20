<?php

declare(strict_types=1);

namespace App\Backoffice\Dashboard;

use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Repository\OrderRepository;
use App\Payment\Enum\PaymentStatus;
use App\Payment\Repository\PaymentRepository;

final readonly class KpiProvider
{
    public function __construct(
        private OrderRepository $orderRepository,
        private PaymentRepository $paymentRepository,
    ) {}

    /** @return array<string, int|string> */
    public function compute(): array
    {
        $today = new \DateTimeImmutable('today');
        $weekStart = new \DateTimeImmutable('monday this week');

        $qbDay = $this->orderRepository->createQueryBuilder('o')
            ->select('COUNT(o.id)')
            ->where('o.createdAt >= :from')
            ->setParameter('from', $today)
            ->getQuery();

        $qbWeek = $this->orderRepository->createQueryBuilder('o')
            ->select('COUNT(o.id)')
            ->where('o.createdAt >= :from')
            ->setParameter('from', $weekStart)
            ->getQuery();

        $qbPending = $this->orderRepository->createQueryBuilder('o')
            ->select('COUNT(o.id)')
            ->where('o.status IN (:statuses)')
            ->setParameter('statuses', [
                OrderStatus::PENDING_CONFIRMATION->value,
                OrderStatus::PENDING_PAYMENT->value,
            ])
            ->getQuery();

        $qbPaid = $this->orderRepository->createQueryBuilder('o')
            ->select('COUNT(o.id)')
            ->where('o.paymentStatus = :paid')
            ->setParameter('paid', OrderPaymentStatus::PAID->value)
            ->getQuery();

        $qbFailed = $this->orderRepository->createQueryBuilder('o')
            ->select('COUNT(o.id)')
            ->where('o.paymentStatus = :failed')
            ->setParameter('failed', OrderPaymentStatus::FAILED->value)
            ->getQuery();

        $qbTotal = $this->orderRepository->createQueryBuilder('o')
            ->select('COUNT(o.id)')
            ->getQuery();

        return [
            'orders_today' => (int) $qbDay->getSingleScalarResult(),
            'orders_week' => (int) $qbWeek->getSingleScalarResult(),
            'orders_pending' => (int) $qbPending->getSingleScalarResult(),
            'payments_paid' => (int) $qbPaid->getSingleScalarResult(),
            'payments_failed' => (int) $qbFailed->getSingleScalarResult(),
            'orders_total' => (int) $qbTotal->getSingleScalarResult(),
        ];
    }
}
