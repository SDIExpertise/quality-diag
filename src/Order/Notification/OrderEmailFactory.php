<?php

declare(strict_types=1);

namespace App\Order\Notification;

use App\Appointment\Entity\Appointment;
use App\Order\Entity\Order;
use Symfony\Bridge\Twig\Mime\TemplatedEmail;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mime\Address;

/**
 * Construit les e-mails transactionnels d'une commande (sans les envoyer :
 * l'envoi et son déclenchement sont du ressort de l'appelant).
 */
final class OrderEmailFactory
{
    public function __construct(
        #[Autowire(env: 'MAILER_FROM')]
        private readonly string $from,
        #[Autowire(env: 'ADMIN_NOTIFICATION_EMAIL')]
        private readonly string $adminNotificationEmail = '',
        #[Autowire(env: 'ADMIN_EMAIL')]
        private readonly string $adminEmail = '',
    ) {
    }

    public function orderConfirmation(Order $order): TemplatedEmail
    {
        return $this->build($order, 'Votre commande %s est enregistrée', 'email/order_confirmation', ['order' => $order]);
    }

    /**
     * E-mail dédié envoyé directement à l'administrateur (sans dépendre d'un BCC).
     */
    public function adminOrderNotification(Order $order): ?TemplatedEmail
    {
        $admin = $this->resolveAdminRecipient();
        $customer = $order->customer();
        if ('' === $admin || null === $customer) {
            return null;
        }

        $total = number_format((float) $order->total()->amount, 2, ',', ' ');

        return (new TemplatedEmail())
            ->from(Address::create($this->from))
            ->to($admin)
            ->replyTo($customer->email())
            ->subject(sprintf('[Nouvelle commande] %s — %s — %s € TTC', $order->reference(), $customer->fullName(), $total))
            ->htmlTemplate('email/admin_order_notification.html.twig')
            ->textTemplate('email/admin_order_notification.txt.twig')
            ->context(['order' => $order, 'customer' => $customer]);
    }

    public function paymentReceived(Order $order): TemplatedEmail
    {
        return $this->build($order, 'Paiement reçu pour la commande %s', 'email/payment_received', ['order' => $order]);
    }

    public function appointmentConfirmed(Order $order, Appointment $appointment): TemplatedEmail
    {
        return $this->build(
            $order,
            'Votre rendez-vous est confirmé — commande %s',
            'email/appointment_confirmed',
            ['order' => $order, 'appointment' => $appointment],
        );
    }

    public function slotConfirmed(
        Order $order,
        \DateTimeImmutable $startAt,
        \DateTimeImmutable $endAt,
        ?string $adminMessage = null,
    ): TemplatedEmail {
        return $this->build(
            $order,
            'Votre rendez-vous est confirmé — commande %s',
            'email/slot_confirmed',
            [
                'order' => $order,
                'startAt' => $startAt,
                'endAt' => $endAt,
                'adminMessage' => $adminMessage,
            ],
        );
    }

    /**
     * @param array<string, mixed> $context
     */
    private function build(Order $order, string $subject, string $template, array $context): TemplatedEmail
    {
        $customer = $order->customer();
        if (null === $customer) {
            throw new \DomainException(sprintf('Order "%s" has no customer to notify.', $order->reference()));
        }

        return (new TemplatedEmail())
            ->from(Address::create($this->from))
            ->to($customer->email())
            ->subject(sprintf($subject, $order->reference()))
            ->htmlTemplate($template.'.html.twig')
            ->textTemplate($template.'.txt.twig')
            ->context($context + ['customer' => $customer]);
    }

    private function resolveAdminRecipient(): string
    {
        $explicit = trim($this->adminNotificationEmail);
        if ('' !== $explicit) {
            return $explicit;
        }

        return trim($this->adminEmail);
    }
}
