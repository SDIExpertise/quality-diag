<?php

declare(strict_types=1);

namespace App\Controller;

use App\Content\Repository\ReviewRepository;
use App\Content\Repository\TeamMemberRepository;
use App\Diagnostic\Service\DiagnosticCatalog;
use App\Shared\Clock\ClockInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class HomeController extends AbstractController
{
    #[Route('/', name: 'app_home', methods: ['GET'])]
    public function index(DiagnosticCatalog $catalog, ReviewRepository $reviews, TeamMemberRepository $team): Response
    {
        return $this->render('home/index.html.twig', [
            'diagnostics' => $catalog->listActive(),
            'reviews' => $reviews->findActive(3),
            'team_members' => $team->findActiveForHome(),
        ]);
    }

    #[Route('/design-system', name: 'app_design_system', methods: ['GET'])]
    public function designSystem(ClockInterface $clock): Response
    {
        return $this->render('home/design_system.html.twig', [
            'now' => $clock->now(),
        ]);
    }
}
