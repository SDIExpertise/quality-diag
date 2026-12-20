<?php

declare(strict_types=1);

namespace App\Content\Controller;

use App\Content\Repository\ArticleRepository;
use App\Content\Repository\ContentPageRepository;
use App\Content\Service\ArticleContentProcessor;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/conseils', name: 'content_conseils_')]
final class ArticleController extends AbstractController
{
    public function __construct(
        private readonly ArticleRepository $articles,
        private readonly ContentPageRepository $pages,
        private readonly ArticleContentProcessor $processor,
    ) {
    }

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): Response
    {
        $published = $this->articles->findPublished();
        $counts = array_fill_keys(ArticleContentProcessor::CATEGORIES, 0);
        $items = [];

        foreach ($published as $article) {
            $category = $this->processor->inferCategory($article);
            if (isset($counts[$category])) {
                ++$counts[$category];
            }
            $items[] = [
                'article' => $article,
                'category' => $category,
            ];
        }

        $categories = [
            ['name' => 'Tous', 'count' => count($published)],
        ];
        foreach (ArticleContentProcessor::CATEGORIES as $cat) {
            $categories[] = ['name' => $cat, 'count' => $counts[$cat]];
        }

        return $this->render('content/conseils_index.html.twig', [
            'articles' => $published,
            'items' => $items,
            'categories' => $categories,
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

        $category = $this->processor->inferCategory($article);
        $processed = $this->processor->process($article->body());

        $all = $this->articles->findPublished(30);
        $sameCat = [];
        $otherCat = [];
        foreach ($all as $candidate) {
            if ($candidate->slug() === $article->slug()) {
                continue;
            }
            $candCategory = $this->processor->inferCategory($candidate);
            $entry = ['article' => $candidate, 'category' => $candCategory];
            if ($candCategory === $category) {
                $sameCat[] = $entry;
            } else {
                $otherCat[] = $entry;
            }
        }
        $related = array_slice([...$sameCat, ...$otherCat], 0, 3);

        return $this->render('content/conseil_show.html.twig', [
            'article' => $article,
            'category' => $category,
            'headings' => $processed['headings'],
            'firstHalf' => $processed['firstHalf'],
            'secondHalf' => $processed['secondHalf'],
            'readingTime' => $processed['readingLabel'],
            'related' => $related,
        ]);
    }
}
