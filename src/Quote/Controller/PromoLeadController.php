<?php

declare(strict_types=1);

namespace App\Quote\Controller;

use App\Pricing\Entity\PromoCode;
use App\Quote\Entity\PromoLead;
use App\Quote\Message\PromoLeadReminder;
use App\Quote\Repository\PromoLeadRepository;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bridge\Twig\Mime\TemplatedEmail;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Messenger\MessageBusInterface;
use Symfony\Component\Messenger\Stamp\DelayStamp;
use Symfony\Component\Mime\Address;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final class PromoLeadController extends AbstractController
{
    private const CODE_PREFIX = 'BIEN-';
    private const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    private const CODE_LENGTH = 6;
    private const DISCOUNT_AMOUNT = '20.00';
    private const DISCOUNT_CURRENCY = 'EUR';
    private const EXPIRY_HOURS = 48;

    public function __construct(
        private readonly PromoLeadRepository $leads,
        private readonly EntityManagerInterface $em,
        private readonly MailerInterface $mailer,
        private readonly MessageBusInterface $bus,
        private readonly ClockInterface $clock,
        #[Autowire(env: 'MAILER_FROM')]
        private readonly string $mailerFrom,
        #[Autowire(env: 'ADMIN_NOTIFICATION_EMAIL')]
        private readonly string $adminNotificationEmail = '',
    ) {
    }

    private function generateUniqueCode(): string
    {
        $alphabet = self::CODE_ALPHABET;
        $len = strlen($alphabet);
        $suffix = '';
        for ($i = 0; $i < self::CODE_LENGTH; $i++) {
            $suffix .= $alphabet[random_int(0, $len - 1)];
        }

        return self::CODE_PREFIX . $suffix;
    }

    #[Route('/offre-bienvenue', name: 'app_promo_lead_capture', methods: ['POST'])]
    public function capture(Request $request): JsonResponse
    {
        $csrf = (string) $request->request->get('_token', '');
        if (!$this->isCsrfTokenValid('promo_lead_capture', $csrf)) {
            return new JsonResponse(['ok' => false, 'error' => 'Jeton de sécurité expiré. Rechargez la page.'], Response::HTTP_BAD_REQUEST);
        }

        $email = strtolower(trim((string) $request->request->get('email', '')));
        $phone = trim((string) $request->request->get('phone', ''));
        $consent = (bool) $request->request->get('consent', false);

        if ('' === $email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return new JsonResponse(['ok' => false, 'error' => 'Veuillez saisir une adresse e-mail valide.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        if (!$consent) {
            return new JsonResponse(['ok' => false, 'error' => 'Veuillez accepter la politique de confidentialité.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $now = $this->clock->now();
        $code = $this->generateUniqueCode();
        $expiresAt = $now->modify(sprintf('+%d hours', self::EXPIRY_HOURS));

        $promoCode = new PromoCode(
            code: $code,
            label: sprintf('Bon bienvenue scratch %s', $email),
            discountType: PromoCode::TYPE_FIXED,
            discountValue: self::DISCOUNT_AMOUNT,
            createdAt: $now,
        );
        $promoCode->setMaxUses(1);
        $promoCode->setValidFrom($now);
        $promoCode->setValidUntil($expiresAt);

        $lead = new PromoLead(
            email: $email,
            phone: '' !== $phone ? $phone : null,
            propertyType: 'Non précisé',
            projectType: 'Non précisé',
            promoCode: $code,
            consentGiven: true,
            createdAt: $now,
        );

        $this->em->persist($promoCode);
        $this->leads->save($lead);
        $this->em->flush();

        $checkoutUrl = $this->generateUrl('app_checkout_start', [], UrlGeneratorInterface::ABSOLUTE_URL);

        $expiresAtFormatted = $expiresAt->setTimezone(new \DateTimeZone('Europe/Paris'))
            ->format('d/m/Y \à H\hi');

        $mail = (new TemplatedEmail())
            ->from(Address::create($this->mailerFrom))
            ->to($lead->email())
            ->subject("Votre bon de bienvenue -20 € — Quality'Diag")
            ->htmlTemplate('email/promo_welcome.html.twig')
            ->context([
                'code' => $code,
                'checkoutUrl' => $checkoutUrl,
                'expiresAtFormatted' => $expiresAtFormatted,
            ])
            ->text(sprintf(
                "Bonjour,\n\nMerci pour votre intérêt pour Quality'Diag !\nVoici votre bon de bienvenue offrant -20 € sur vos diagnostics immobiliers :\n\n%s\n\nValable jusqu'au %s. Utilisez-le directement dans notre simulateur en ligne :\n%s\n\nÀ très vite,\nL'équipe Quality'Diag — 01 60 43 48 29",
                $code,
                $expiresAtFormatted,
                $checkoutUrl,
            ));

        $admin = trim($this->adminNotificationEmail);
        if ('' !== $admin && strtolower($admin) !== strtolower($lead->email())) {
            $mail->bcc($admin);
        }

        try {
            $this->mailer->send($mail);
        } catch (TransportExceptionInterface) {
            // Le prospect est enregistré ; on révèle quand même la carte à gratter.
        }

        // Emails de relance si aucune commande passée
        $leadId = (string) $lead->id();
        $this->bus->dispatch(
            new PromoLeadReminder($leadId, $email, $code, $checkoutUrl, '24h'),
            [new DelayStamp(24 * 3600 * 1000)]
        );
        $this->bus->dispatch(
            new PromoLeadReminder($leadId, $email, $code, $checkoutUrl, '1h'),
            [new DelayStamp(47 * 3600 * 1000)]
        );

        return new JsonResponse([
            'ok' => true,
            'code' => $code,
            'label' => sprintf('Bon de bienvenue -%s € (valable 48 h)', self::DISCOUNT_AMOUNT),
        ]);
    }
}
