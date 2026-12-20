<?php

declare(strict_types=1);

namespace App\Quote\Controller;

use App\Quote\Entity\PromoLead;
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
use Symfony\Component\Mime\Address;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final class PromoLeadController extends AbstractController
{
    public const WELCOME_CODE = 'BIENVENUE10';

    public function __construct(
        private readonly PromoLeadRepository $leads,
        private readonly EntityManagerInterface $em,
        private readonly MailerInterface $mailer,
        private readonly ClockInterface $clock,
        #[Autowire(env: 'MAILER_FROM')]
        private readonly string $mailerFrom,
        #[Autowire(env: 'ADMIN_NOTIFICATION_EMAIL')]
        private readonly string $adminNotificationEmail = '',
    ) {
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
        $propertyType = trim((string) $request->request->get('property_type', ''));
        $projectType = trim((string) $request->request->get('project_type', ''));
        $consent = (bool) $request->request->get('consent', false);

        if ('' === $email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return new JsonResponse(['ok' => false, 'error' => 'Veuillez saisir une adresse e-mail valide.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        if (!$consent) {
            return new JsonResponse(['ok' => false, 'error' => 'Veuillez accepter la politique de confidentialité.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $lead = new PromoLead(
            email: $email,
            phone: '' !== $phone ? $phone : null,
            propertyType: '' !== $propertyType ? $propertyType : 'Non précisé',
            projectType: '' !== $projectType ? $projectType : 'Non précisé',
            promoCode: self::WELCOME_CODE,
            consentGiven: true,
            createdAt: $this->clock->now(),
        );

        $this->leads->save($lead);
        $this->em->flush();

        $checkoutUrl = $this->generateUrl('app_checkout_start', [], UrlGeneratorInterface::ABSOLUTE_URL);
        $mail = (new TemplatedEmail())
            ->from(Address::create($this->mailerFrom))
            ->to($lead->email())
            ->subject("Votre code cadeau -10 % — Quality'Diag")
            ->htmlTemplate('email/promo_welcome.html.twig')
            ->context([
                'code' => self::WELCOME_CODE,
                'checkoutUrl' => $checkoutUrl,
            ])
            ->text(sprintf(
                "Bonjour,\n\nMerci pour votre intérêt pour Quality'Diag !\nVoici votre code de bienvenue offrant -10 %% sur vos diagnostics immobiliers :\n\n%s\n\nUtilisez-le directement dans notre simulateur en ligne :\n%s\n\nÀ très vite,\nL'équipe Quality'Diag — 01 60 43 48 29",
                self::WELCOME_CODE,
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

        return new JsonResponse([
            'ok' => true,
            'code' => self::WELCOME_CODE,
            'label' => 'Offre de bienvenue (-10 %)',
        ]);
    }
}
