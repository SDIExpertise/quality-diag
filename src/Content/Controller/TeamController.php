<?php

declare(strict_types=1);

namespace App\Content\Controller;

use App\Content\Entity\TeamMember;
use App\Content\Repository\ArticleRepository;
use App\Content\Repository\TeamMemberRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Pages publiques Équipe, Profils E-E-A-T (/equipe/{slug}) et Certifications vérifiables (/certifications).
 */
final class TeamController extends AbstractController
{
    public function __construct(
        private readonly TeamMemberRepository $team,
        private readonly ArticleRepository $articles,
    ) {
    }

    #[Route('/equipe', name: 'content_team_index', methods: ['GET'])]
    public function index(): Response
    {
        $members = $this->team->findAllActive();
        $grouped = [];
        foreach (TeamMember::DEPARTMENT_LABELS as $key => $label) {
            $grouped[$key] = ['label' => $label, 'members' => []];
        }
        foreach ($members as $m) {
            $dept = $m->department();
            if (!isset($grouped[$dept])) {
                $grouped[$dept] = ['label' => $m->departmentLabel(), 'members' => []];
            }
            $grouped[$dept]['members'][] = $m;
        }

        return $this->render('content/team_index.html.twig', [
            'groups' => array_filter($grouped, static fn (array $g): bool => [] !== $g['members']),
            'total_count' => count($members),
        ]);
    }

    #[Route('/equipe/{slug}', name: 'content_team_show', methods: ['GET'])]
    public function show(string $slug): Response
    {
        $member = $this->team->findOneBySlug($slug);
        if (null === $member) {
            throw $this->createNotFoundException(sprintf('Membre « %s » introuvable.', $slug));
        }

        $articles = $this->articles->findPublishedByAuthor($member, 12);

        return $this->render('content/team_show.html.twig', [
            'member' => $member,
            'articles' => $articles,
        ]);
    }

    #[Route('/certifications', name: 'content_certifications', methods: ['GET'])]
    public function certifications(): Response
    {
        return $this->render('content/certifications.html.twig', [
            'technicians' => $this->team->findCertifiedTechnicians(),
        ]);
    }

    #[Route('/assurance', name: 'content_assurance', methods: ['GET'])]
    public function assurance(): Response
    {
        return $this->render('content/assurance.html.twig');
    }
}
