<?php

declare(strict_types=1);

namespace App\Quote\Service;

use App\Quote\Entity\Quote;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Twig\Environment;

final class QuoteMailer
{
    public function __construct(
        private readonly MailerInterface $mailer,
        private readonly Environment $twig,
        #[Autowire(env: 'MAILER_FROM')]
        private readonly string $from,
        #[Autowire(env: 'ADMIN_NOTIFICATION_EMAIL')]
        private readonly string $adminNotificationEmail = '',
    ) {
    }

    public function send(Quote $quote, string $pdfBytes, ?string $resumeUrl = null): void
    {
        $html = $this->twig->render('email/quote_download.html.twig', [
            'quote' => $quote,
            'resumeUrl' => $resumeUrl,
        ]);

        $email = (new Email())
            ->from($this->from)
            ->to($quote->email())
            ->subject(sprintf("Votre devis %s — Quality'Diag", $quote->reference()))
            ->html($html)
            ->attach($pdfBytes, sprintf('devis-%s.pdf', $quote->reference()), 'application/pdf');

        $admin = trim($this->adminNotificationEmail);
        if ('' !== $admin && strtolower($admin) !== strtolower($quote->email())) {
            $email->bcc($admin);
        }

        try {
            $this->mailer->send($email);
        } catch (TransportExceptionInterface) {
            // Le devis est déjà enregistré en base ; on n'interrompt pas le parcours utilisateur.
        }
    }
}
