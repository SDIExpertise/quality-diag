<?php

declare(strict_types=1);

namespace App\Diagnostic\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/travaux', name: 'travaux_')]
final class TravauxController extends AbstractController
{
    #[Route('/{reference}', name: 'fiche', methods: ['GET'])]
    public function fiche(string $reference): Response
    {
        return $this->forward(DiagnosticCatalogController::class.'::fiche', ['reference' => $reference]);
    }
}
