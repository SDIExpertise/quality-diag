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
    ) {
    }

    public function orderConfirmation(Order $order): TemplatedEmail
    {
        return $this->build($order, 'Votre commande %s est enregistrée', 'email/order_confirmation', ['order' => $order]);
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

    /**
     * @param array<string, mixed> $context
     */
    private function build(Order $order, string $subject, string $template, array $context): TemplatedEmail
    {
        $customer = $order->customer();
        if (null === $customer) {
            throw new \DomainException(sprintf('Order "%s" has no customer to notify.', $order->reference()));
        }

        $email = (new TemplatedEmail())
            ->from(Address::create($this->from))
            ->to($customer->email())
            ->subject(sprintf($subject, $order->reference()))
            ->htmlTemplate($template.'.html.twig')
            ->textTemplate($template.'.txt.twig')
            ->context($context + ['customer' => $customer]);

        $admin = trim($this->adminNotificationEmail);
        if ('' !== $admin && strtolower($admin) !== strtolower($customer->email())) {
            $email->bcc($admin);
        }

        return $email;
    }
}
