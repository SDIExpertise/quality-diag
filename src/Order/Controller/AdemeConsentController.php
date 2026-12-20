<?php

declare(strict_types=1);

namespace App\Order\Controller;

use App\Order\Ademe\AdemeConsentService;
use App\Order\Repository\OrderRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Recueil ou retrait du consentement ADEME hors tunnel (accès par token unique).
 */
final class AdemeConsentController extends AbstractController
{
    public function __construct(
        private readonly OrderRepository $orders,
        private readonly AdemeConsentService $ademeConsent,
    ) {
    }

    #[Route('/consentement-ademe/{token}', name: 'app_ademe_consent', methods: ['GET', 'POST'])]
    public function consent(string $token, Request $request): Response
    {
        $order = $this->orders->findOneBy(['ademeToken' => $token]);
        if (null === $order) {
            throw $this->createNotFoundException('Demande de consentement ADEME introuvable.');
        }

        $errors = [];
        if ($request->isMethod('POST')) {
            if (!$this->isCsrfTokenValid('ademe_consent_'.$token, (string) $request->request->get('_token'))) {
                $errors[] = 'Jeton de sécurité invalide. Merci de réessayer.';
            }
            $raw = $request->request->get('ademe_consent');
            if ('1' !== $raw && '0' !== $raw) {
                $errors[] = 'Veuillez indiquer votre choix (Oui ou Non).';
            }

            if ([] === $errors) {
                $this->ademeConsent->record($order, '1' === $raw, AdemeConsentService::CHANNEL_LINK);
                $this->addFlash('success', 'Votre choix ADEME a bien été enregistré. Vous pouvez télécharger votre justificatif PDF ci-dessous.');

                return $this->redirectToRoute('app_ademe_consent', ['token' => $token]);
            }
        }

        return $this->render('ademe/consent.html.twig', [
            'order' => $order,
            'token' => $token,
            'errors' => $errors,
        ]);
    }

    #[Route('/consentement-ademe/{token}/pdf', name: 'app_ademe_consent_pdf', methods: ['GET'])]
    public function pdf(string $token): Response
    {
        $order = $this->orders->findOneBy(['ademeToken' => $token]);
        if (null === $order || !$order->hasAdemeConsentAnswer()) {
            throw $this->createNotFoundException('Justificatif ADEME indisponible.');
        }

        $pdfData = $this->ademeConsent->pdfFor($order);
        if (null === $pdfData) {
            throw $this->createNotFoundException('Justificatif ADEME indisponible.');
        }

        return new Response($pdfData[0], Response::HTTP_OK, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => sprintf('attachment; filename="%s"', $pdfData[1]),
        ]);
    }
}
