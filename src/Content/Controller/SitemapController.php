<?php

declare(strict_types=1);

namespace App\Content\Controller;

use App\Content\Repository\ArticleRepository;
use App\Content\Repository\CommuneRepository;
use App\Content\Repository\ContentPageRepository;
use App\Content\Repository\TeamMemberRepository;
use App\Diagnostic\Service\DiagnosticCatalog;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final class SitemapController extends AbstractController
{
    public function __construct(
        private readonly DiagnosticCatalog $diagnostics,
        private readonly ArticleRepository $articles,
        private readonly ContentPageRepository $pages,
        private readonly CommuneRepository $communes,
        private readonly ?TeamMemberRepository $team = null,
    ) {
    }

    #[Route('/sitemap.xml', name: 'app_sitemap', methods: ['GET'])]
    public function index(): Response
    {
        $urls = [];

        foreach ([
            ['route' => 'app_home', 'priority' => '1.0', 'changefreq' => 'weekly'],
            ['route' => 'diagnostic_index', 'priority' => '0.9', 'changefreq' => 'weekly'],
            ['route' => 'content_conseils_index', 'priority' => '0.8', 'changefreq' => 'weekly'],
            ['route' => 'content_communes_index', 'priority' => '0.8', 'changefreq' => 'monthly'],
            ['route' => 'content_cabinet', 'priority' => '0.7', 'changefreq' => 'monthly'],
            ['route' => 'content_team_index', 'priority' => '0.7', 'changefreq' => 'monthly'],
            ['route' => 'content_certifications', 'priority' => '0.7', 'changefreq' => 'monthly'],
            ['route' => 'content_contact', 'priority' => '0.7', 'changefreq' => 'monthly'],
            ['route' => 'content_mentions_legales', 'priority' => '0.3', 'changefreq' => 'yearly'],
            ['route' => 'content_confidentialite', 'priority' => '0.3', 'changefreq' => 'yearly'],
        ] as $page) {
            $urls[] = [
                'loc' => $this->generateUrl($page['route'], [], UrlGeneratorInterface::ABSOLUTE_URL),
                'changefreq' => $page['changefreq'],
                'priority' => $page['priority'],
                'lastmod' => null,
            ];
        }

        foreach ($this->diagnostics->listActive() as $d) {
            $urls[] = [
                'loc' => $this->generateUrl('diagnostic_fiche', ['reference' => strtolower($d->reference())], UrlGeneratorInterface::ABSOLUTE_URL),
                'changefreq' => 'monthly',
                'priority' => '0.8',
                'lastmod' => $d->updatedAt()->format('Y-m-d'),
            ];
        }

        foreach ($this->articles->findPublished() as $a) {
            $urls[] = [
                'loc' => $this->generateUrl('content_conseils_show', ['slug' => $a->slug()], UrlGeneratorInterface::ABSOLUTE_URL),
                'changefreq' => 'monthly',
                'priority' => '0.7',
                'lastmod' => $a->publishedAt()->format('Y-m-d'),
            ];
        }

        foreach ($this->pages->findGuides() as $g) {
            $urls[] = [
                'loc' => $this->generateUrl('content_guide_show', ['slug' => $g->slug()], UrlGeneratorInterface::ABSOLUTE_URL),
                'changefreq' => 'monthly',
                'priority' => '0.6',
                'lastmod' => null,
            ];
        }

        foreach ($this->communes->findAllOrdered() as $c) {
            $urls[] = [
                'loc' => $this->generateUrl('content_commune_show', ['slug' => $c->slug()], UrlGeneratorInterface::ABSOLUTE_URL),
                'changefreq' => 'monthly',
                'priority' => '0.6',
                'lastmod' => null,
            ];
        }

        if (null !== $this->team) {
            foreach ($this->team->findAllActive() as $m) {
                $urls[] = [
                    'loc' => $this->generateUrl('content_team_show', ['slug' => $m->slug()], UrlGeneratorInterface::ABSOLUTE_URL),
                    'changefreq' => 'monthly',
                    'priority' => '0.6',
                    'lastmod' => null,
                ];
            }
        }

        $xml = $this->renderView('content/sitemap.xml.twig', ['urls' => $urls]);

        return new Response($xml, Response::HTTP_OK, [
            'Content-Type' => 'application/xml; charset=UTF-8',
        ]);
    }
}
