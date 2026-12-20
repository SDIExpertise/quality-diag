<?php

declare(strict_types=1);

namespace App\Security\Controller;

use App\Customer\Entity\AccountActivationToken;
use App\Customer\Repository\AccountActivationTokenRepository;
use App\Customer\Repository\CustomerRepository;
use App\Shared\Clock\ClockInterface;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Twig\Environment;

final class PasswordResetController extends AbstractController
{
    public function __construct(
        private readonly CustomerRepository $customers,
        private readonly AccountActivationTokenRepository $tokens,
        private readonly UserPasswordHasherInterface $passwordHasher,
        private readonly EntityManagerInterface $em,
        private readonly MailerInterface $mailer,
        private readonly Environment $twig,
        private readonly ClockInterface $clock,
        #[Autowire(env: 'MAILER_FROM')]
        private readonly string $mailerFrom,
    ) {
    }

    #[Route('/mot-de-passe-oublie', name: 'app_forgot_password', methods: ['GET', 'POST'])]
    public function request(Request $request): Response
    {
        $sent = false;
        $error = null;
        $emailValue = '';

        if ($request->isMethod('POST')) {
            $csrf = (string) $request->request->get('_csrf_token', '');
            $emailValue = strtolower(trim((string) $request->request->get('email', '')));

            if (!$this->isCsrfTokenValid('forgot_password', $csrf)) {
                $error = 'Jeton de sécurité expiré. Veuillez réessayer.';
            } elseif ('' === $emailValue || !filter_var($emailValue, FILTER_VALIDATE_EMAIL)) {
                $error = 'Veuillez saisir une adresse e-mail valide.';
            } else {
                $customer = $this->customers->findOneByEmail($emailValue);
                if (null !== $customer) {
                    $now = $this->clock->now();
                    $resetToken = new AccountActivationToken($customer, $now);
                    $this->em->persist($resetToken);
                    $this->em->flush();

                    $resetUrl = $this->generateUrl(
                        'app_reset_password',
                        ['token' => $resetToken->token()],
                        UrlGeneratorInterface::ABSOLUTE_URL,
                    );

                    $html = $this->twig->render('email/password_reset.html.twig', [
                        'resetUrl' => $resetUrl,
                        'customer' => $customer,
                        'ttlHours' => AccountActivationToken::TTL_HOURS,
                    ]);

                    $mail = (new Email())
                        ->from(Address::create($this->mailerFrom))
                        ->to($customer->email())
                        ->subject("Réinitialisation de votre mot de passe — Quality'Diag")
                        ->html($html)
                        ->text(sprintf(
                            "Bonjour,\n\nVous avez demandé à réinitialiser votre mot de passe Quality'Diag.\nCliquez sur ce lien (valable %d heures) :\n%s\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail.",
                            AccountActivationToken::TTL_HOURS,
                            $resetUrl,
                        ));

                    try {
                        $this->mailer->send($mail);
                    } catch (TransportExceptionInterface) {
                        // Ne pas divulguer l'état SMTP ni l'existence du compte.
                    }
                }

                $sent = true;
            }
        }

        return $this->render('security/forgot_password.html.twig', [
            'sent' => $sent,
            'error' => $error,
            'email' => $emailValue,
        ]);
    }

    #[Route('/reinitialiser-mot-de-passe/{token}', name: 'app_reset_password', methods: ['GET', 'POST'])]
    public function reset(Request $request, string $token): Response
    {
        $tokenEntity = $this->tokens->findOneByToken($token);
        $invalid = null === $tokenEntity || $tokenEntity->isUsed() || $tokenEntity->isExpired($this->clock);

        if ($invalid) {
            return $this->render('security/reset_password.html.twig', [
                'token' => $token,
                'invalid' => true,
                'error' => null,
            ]);
        }

        $error = null;
        if ($request->isMethod('POST')) {
            $csrf = (string) $request->request->get('_csrf_token', '');
            $password = (string) $request->request->get('password', '');
            $confirm = (string) $request->request->get('password_confirm', '');

            if (!$this->isCsrfTokenValid('reset_password_'.$token, $csrf)) {
                $error = 'Jeton de sécurité expiré. Veuillez réessayer.';
            } elseif (mb_strlen($password) < 8) {
                $error = 'Votre nouveau mot de passe doit contenir au moins 8 caractères.';
            } elseif ($password !== $confirm) {
                $error = 'Les deux mots de passe ne correspondent pas.';
            } else {
                $now = $this->clock->now();
                $customer = $tokenEntity->customer();
                $customer->changePassword($this->passwordHasher->hashPassword($customer, $password), $now);
                $customer->markVerified($now);
                $tokenEntity->consume($this->clock);
                $this->em->flush();

                $this->addFlash('success', 'Votre mot de passe a été mis à jour. Vous pouvez maintenant vous connecter.');

                return $this->redirectToRoute('app_login');
            }
        }

        return $this->render('security/reset_password.html.twig', [
            'token' => $token,
            'invalid' => false,
            'error' => $error,
        ]);
    }
}
