<?php

declare(strict_types=1);

namespace App\Payment\Controller;

use App\Payment\Gateway\PaymentGatewayException;
use App\Payment\Service\PaymentWebhookProcessor;
use App\Payment\Service\WebhookOutcome;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class PaymentWebhookController extends AbstractController
{
    public function __construct(
        private readonly PaymentWebhookProcessor $processor,
        private readonly LoggerInterface $logger,
    ) {
    }

    #[Route('/webhooks/payment/{provider}', name: 'app_payment_webhook', methods: ['POST'])]
    public function __invoke(string $provider, Request $request): Response
    {
        $rawPayload = $request->getContent();
        $signature = $request->headers->get('X-Payment-Signature')
            ?? $request->headers->get('Payplug-Signature')
            ?? '';

        try {
            $outcome = $this->processor->process($provider, $rawPayload, $signature);
        } catch (PaymentGatewayException $e) {
            $this->logger->warning('Payment webhook rejected', [
                'provider' => $provider,
                'error' => $e->getMessage(),
            ]);

            return new JsonResponse(['status' => 'rejected'], Response::HTTP_BAD_REQUEST);
        }

        return new JsonResponse(['status' => $outcome->value], Response::HTTP_OK);
    }
}
