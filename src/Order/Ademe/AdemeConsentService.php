<?php

declare(strict_types=1);

namespace App\Order\Ademe;

use App\Order\Entity\Order;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\RequestStack;

/**
 * Point d'entrée unique du recueil et de la preuve de consentement ADEME.
 */
final class AdemeConsentService
{
    public const string CHANNEL_CHECKOUT = 'checkout';
    public const string CHANNEL_LINK = 'link';
    public const string CHANNEL_ADMIN = 'admin';

    public function __construct(
        private readonly AdemeConsentPdfGenerator $pdfGenerator,
        private readonly EntityManagerInterface $em,
        private readonly RequestStack $requestStack,
        private readonly ClockInterface $clock,
    ) {
    }

    public function apply(Order $order, bool $answer, string $channel): void
    {
        $ip = $this->requestStack->getCurrentRequest()?->getClientIp();
        $order->recordAdemeConsent($answer, $this->clock->now(), $ip, $channel);
    }

    public function record(Order $order, bool $answer, string $channel): void
    {
        $this->apply($order, $answer, $channel);
        $this->em->flush();
    }

    /** @return array{0: string, 1: string}|null */
    public function pdfFor(Order $order): ?array
    {
        if (!$order->hasAdemeConsentAnswer()) {
            return null;
        }

        return [$this->pdfGenerator->render($order), $this->pdfGenerator->filename($order)];
    }
}
