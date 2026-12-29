<?php

declare(strict_types=1);

namespace App\Quote\MessageHandler;

use App\Customer\Repository\CustomerRepository;
use App\Order\Repository\OrderRepository;
use App\Pricing\Repository\PromoCodeRepository;
use App\Quote\Message\PromoLeadReminder;
use Symfony\Bridge\Twig\Mime\TemplatedEmail;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;
use Symfony\Component\Mime\Address;

#[AsMessageHandler]
final class PromoLeadReminderHandler
{
    public function __construct(
        private readonly CustomerRepository $customers,
        private readonly OrderRepository $orders,
        private readonly PromoCodeRepository $promoCodes,
        private readonly MailerInterface $mailer,
        #[Autowire(env: 'MAILER_FROM')]
        private readonly string $mailerFrom,
    ) {
    }

    public function __invoke(PromoLeadReminder $message): void
    {
        // Skip if the promo code has already been used (customer placed an order with it)
        $promoCode = $this->promoCodes->findOneByCode($message->promoCode);
        if (null !== $promoCode && $promoCode->usedCount() >= 1) {
            return;
        }

        // Skip if the customer has already placed at least one order
        $customer = $this->customers->findOneByEmail($message->email);
        if (null !== $customer) {
            $existingOrders = $this->orders->findByCustomer($customer);
            if (count($existingOrders) > 0) {
                return;
            }
        }

        $template = match ($message->reminderType) {
            '1h' => 'email/promo_reminder_1h.html.twig',
            default => 'email/promo_reminder_24h.html.twig',
        };

        $subject = match ($message->reminderType) {
            '1h' => "Dernière heure — votre bon −20 € expire bientôt — Quality'Diag",
            default => "Votre bon −20 € expire dans 24 h — Quality'Diag",
        };

        $mail = (new TemplatedEmail())
            ->from(Address::create($this->mailerFrom))
            ->to($message->email)
            ->subject($subject)
            ->htmlTemplate($template)
            ->context([
                'code' => $message->promoCode,
                'checkoutUrl' => $message->checkoutUrl,
            ]);

        try {
            $this->mailer->send($mail);
        } catch (TransportExceptionInterface) {
            // Silently ignore transport failures for reminder emails
        }
    }
}
