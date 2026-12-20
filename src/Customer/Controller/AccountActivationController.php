<?php

declare(strict_types=1);

namespace App\Customer\Controller;

use App\Customer\Service\AccountActivationService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class AccountActivationController extends AbstractController
{
    public function __construct(
        private readonly AccountActivationService $activationService,
        private readonly EntityManagerInterface $em,
    ) {
    }

    #[Route('/activate/{token}', name: 'customer_activate', methods: ['GET'])]
    public function activate(string $token): Response
    {
        try {
            $this->activationService->consume($token);
            $this->em->flush();

            $this->addFlash('success', 'Votre compte a bien été activé. Vous pouvez maintenant vous connecter.');
        } catch (\RuntimeException $e) {
            $this->addFlash('error', $e->getMessage());
        }

        return $this->redirectToRoute('app_login');
    }
}
