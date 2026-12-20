<?php

declare(strict_types=1);

namespace App\Content\Controller;

use App\Content\Repository\ArticleRepository;
use App\Content\Repository\ContentPageRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/conseils', name: 'content_conseils_')]
final class ArticleController extends AbstractController
{
    public function __construct(
        private readonly ArticleRepository $articles,
        private readonly ContentPageRepository $pages,
    ) {
    }

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): Response
    {
        return $this->render('content/conseils_index.html.twig', [
            'articles' => $this->articles->findPublished(),
            'guides' => $this->pages->findGuides(),
        ]);
    }

    #[Route('/{slug}', name: 'show', methods: ['GET'])]
    public function show(string $slug): Response
    {
        $article = $this->articles->findPublishedBySlug($slug);
        if (null === $article) {
            throw $this->createNotFoundException(sprintf('Article "%s" introuvable.', $slug));
        }

        return $this->render('content/conseil_show.html.twig', [
            'article' => $article,
            'recent' => $this->articles->findPublished(4),
        ]);
    }
}
