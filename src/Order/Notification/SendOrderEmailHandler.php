<?php

declare(strict_types=1);

namespace App\Order\Notification;

use App\Appointment\Repository\AppointmentRepository;
use App\Order\Ademe\AdemeConsentPdfGenerator;
use App\Order\Cgv\CgvPdfGenerator;
use App\Order\Repository\OrderRepository;
use App\Order\Service\OrderReceiptPdfGenerator;
use Symfony\Bridge\Twig\Mime\TemplatedEmail;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;
use Symfony\Component\Uid\Ulid;

#[AsMessageHandler]
final class SendOrderEmailHandler
{
    public function __construct(
        private readonly OrderRepository $orders,
        private readonly AppointmentRepository $appointments,
        private readonly OrderEmailFactory $factory,
        private readonly MailerInterface $mailer,
        private readonly OrderReceiptPdfGenerator $receiptPdf,
        private readonly AdemeConsentPdfGenerator $ademePdf,
        private readonly CgvPdfGenerator $cgvPdf,
    ) {
    }

    public function __invoke(SendOrderEmail $message): void
    {
        $order = $this->orders->findById(Ulid::fromString($message->orderId));
        // Commande supprimée ou sans client : rien à notifier (pas de rejeu inutile).
        if (null === $order || null === $order->customer()) {
            return;
        }

        $email = match ($message->kind) {
            OrderEmailKind::ORDER_CONFIRMATION => $this->factory->orderConfirmation($order),
            OrderEmailKind::PAYMENT_RECEIVED => $this->factory->paymentReceived($order),
            OrderEmailKind::APPOINTMENT_CONFIRMED => $this->appointmentEmail($order),
        };

        if (null !== $email) {
            if (in_array($message->kind, [OrderEmailKind::ORDER_CONFIRMATION, OrderEmailKind::PAYMENT_RECEIVED], true)) {
                $email->attach(
                    $this->receiptPdf->render($order),
                    $this->receiptPdf->filename($order),
                    'application/pdf',
                );

                $email->attach(
                    $this->cgvPdf->render($order),
                    $this->cgvPdf->filename(),
                    'application/pdf',
                );

                if ($order->requiresAdemeConsent() && $order->hasAdemeConsentAnswer()) {
                    $email->attach(
                        $this->ademePdf->render($order),
                        $this->ademePdf->filename($order),
                        'application/pdf',
                    );
                }
            }

            $this->mailer->send($email);
        }

        if (OrderEmailKind::ORDER_CONFIRMATION === $message->kind) {
            $adminEmail = $this->factory->adminOrderNotification($order);
            if (null !== $adminEmail) {
                $this->mailer->send($adminEmail);
            }
        }
    }

    private function appointmentEmail(\App\Order\Entity\Order $order): ?\Symfony\Bridge\Twig\Mime\TemplatedEmail
    {
        $id = $order->appointmentId();
        $appointment = null !== $id ? $this->appointments->findById($id) : null;

        return null !== $appointment ? $this->factory->appointmentConfirmed($order, $appointment) : null;
    }
}
