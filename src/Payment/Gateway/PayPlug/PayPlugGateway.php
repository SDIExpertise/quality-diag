<?php

declare(strict_types=1);

namespace App\Payment\Gateway\PayPlug;

use App\Order\Entity\Order;
use App\Payment\Entity\Payment as PaymentEntity;
use App\Payment\Enum\PaymentStatus;
use App\Payment\Gateway\PaymentGatewayException;
use App\Payment\Gateway\PaymentGatewayInterface;
use App\Payment\Gateway\PaymentIntentDescriptor;
use App\Payment\Gateway\WebhookEvent;
use App\Property\Repository\PropertyRepository;
use Payplug\Exception\HttpException as PayplugHttpException;
use Payplug\Exception\PayplugException;
use Payplug\Notification;
use Payplug\Payplug;
use Payplug\Resource\Payment as PayPlugPayment;

/**
 * PayPlug payment gateway (hosted payment page).
 *
 * @see https://docs.payplug.com/api
 */
final class PayPlugGateway implements PaymentGatewayInterface
{
    public const NAME = 'payplug';

    private readonly Payplug $client;

    public function __construct(
        string $secretKey,
        private readonly string $notificationUrl,
        private readonly PropertyRepository $properties,
    ) {
        if ('' === trim($secretKey)) {
            throw new \InvalidArgumentException('PayPlug secret key is required.');
        }
        $this->client = new Payplug($secretKey);
    }

    public function name(): string
    {
        return self::NAME;
    }

    public function createIntent(Order $order, PaymentEntity $payment, string $returnUrl, string $cancelUrl): PaymentIntentDescriptor
    {
        $billing = $this->buildBilling($order);

        try {
            $resource = PayPlugPayment::create([
                'amount' => $this->toMinorUnits($payment->amount()->amount),
                'currency' => strtoupper($payment->amount()->currency->code),
                'billing' => $billing,
                'shipping' => ['delivery_type' => 'BILLING'],
                'hosted_payment' => [
                    'return_url' => $returnUrl,
                    'cancel_url' => $cancelUrl,
                ],
                'notification_url' => $this->notificationUrl,
                'metadata' => [
                    'order_id' => (string) $order->id(),
                    'order_reference' => $order->reference(),
                    'payment_id' => (string) $payment->id(),
                ],
            ], $this->client);
        } catch (PayplugHttpException $e) {
            $detail = $e->getHttpResponse() ?? '';
            throw new PaymentGatewayException('PayPlug intent creation failed: '.$e->getMessage().' — '.$detail, 0, $e);
        } catch (PayplugException $e) {
            throw new PaymentGatewayException('PayPlug intent creation failed: '.$e->getMessage(), 0, $e);
        }

        if (!$resource instanceof PayPlugPayment || !isset($resource->id)) {
            throw new PaymentGatewayException('PayPlug returned an unexpected payment resource.');
        }

        $redirectUrl = $resource->hosted_payment->payment_url ?? null;
        if (!is_string($redirectUrl) || '' === $redirectUrl) {
            throw new PaymentGatewayException('PayPlug did not return a hosted payment URL.');
        }

        return new PaymentIntentDescriptor(
            providerReference: (string) $resource->id,
            redirectUrl: $redirectUrl,
            returnUrl: $returnUrl,
        );
    }

    public function parseWebhook(string $rawPayload, string $signature): WebhookEvent
    {
        try {
            $resource = Notification::treat($rawPayload, $this->client);
        } catch (\Throwable $e) {
            throw new PaymentGatewayException('PayPlug webhook verification failed: '.$e->getMessage(), 0, $e);
        }

        if (!$resource instanceof PayPlugPayment || !isset($resource->id)) {
            throw new PaymentGatewayException('PayPlug webhook is not a Payment resource.');
        }

        return new WebhookEvent(
            provider: self::NAME,
            eventId: (string) $resource->id,
            providerReference: (string) $resource->id,
            status: $this->mapStatus($resource),
            rawPayload: $rawPayload,
        );
    }

    private function mapStatus(PayPlugPayment $resource): PaymentStatus
    {
        if (true === ($resource->is_paid ?? false)) {
            return PaymentStatus::PAID;
        }
        if (isset($resource->failure)) {
            return PaymentStatus::FAILED;
        }
        if (true === ($resource->authorization ?? null) && isset($resource->authorization)) {
            return PaymentStatus::AUTHORIZED;
        }

        return PaymentStatus::PROCESSING;
    }

    /** @return array<string, string> */
    private function buildBilling(Order $order): array
    {
        $customer = $order->customer();
        $property = $this->properties->findById($order->propertyId());
        $address  = $property?->address();

        $billing = [
            'first_name' => $customer?->firstName() ?? 'Client',
            'last_name'  => $customer?->lastName()  ?? 'QualityDiag',
            'email'      => $customer?->email()      ?? '',
            'address1'   => $address?->street        ?? '',
            'postcode'   => $address?->postalCode    ?? '',
            'city'       => $address?->city          ?? '',
            'country'    => 'FR',
        ];

        $phone = $customer?->phone();
        if (null !== $phone && '' !== $phone) {
            $billing['phone'] = $phone;
        }

        return $billing;
    }

    private function toMinorUnits(string $decimalAmount): int
    {
        return (int) bcmul($decimalAmount, '100', 0);
    }
}
