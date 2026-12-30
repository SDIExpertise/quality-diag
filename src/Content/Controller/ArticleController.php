<?php

declare(strict_types=1);

namespace App\Content\Controller;

use App\Content\Repository\ArticleRepository;
use App\Content\Repository\ContentPageRepository;
use App\Content\Service\ArticleContentProcessor;
use App\Content\Service\BlockRenderer;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/conseils', name: 'content_conseils_')]
final class ArticleController extends AbstractController
{
    public function __construct(
        private readonly ArticleRepository $articles,
        private readonly ContentPageRepository $pages,
        private readonly ArticleContentProcessor $processor,
        private readonly BlockRenderer $blockRenderer,
        private readonly EntityManagerInterface $em,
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
    public function show(string $slug, Request $request): Response
    {
        $article = $this->articles->findPublishedBySlug($slug);
        if (null === $article) {
            throw $this->createNotFoundException(sprintf('Article "%s" introuvable.', $slug));
        }

        $category = $this->processor->inferCategory($article);

        if ($article->isBlockEditor()) {
            $blocksHtml = $this->blockRenderer->render($article->bodyBlocks());
            $processed = $this->processor->process($blocksHtml, $article->coverImage());
        } else {
            $processed = $this->processor->process($article->body(), $article->coverImage());
        }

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
        $voteCookie = 'qd_vote_'.$article->id()->toBase32();

        return $this->render('content/conseil_show.html.twig', [
            'article' => $article,
            'category' => $category,
            'headings' => $processed['headings'],
            'firstHalf' => $processed['firstHalf'],
            'secondHalf' => $processed['secondHalf'],
            'readingTime' => $processed['readingLabel'],
            'related' => $related,
            'alreadyVoted' => $request->cookies->has($voteCookie),
        ]);
    }

    #[Route('/{slug}/vote', name: 'vote', methods: ['POST'])]
    public function vote(string $slug, Request $request): JsonResponse
    {
        $article = $this->articles->findPublishedBySlug($slug);
        if (null === $article) {
            return new JsonResponse(['error' => 'Article introuvable.'], Response::HTTP_NOT_FOUND);
        }

        $payload = json_decode($request->getContent(), true);
        $choice = is_array($payload) ? ($payload['choice'] ?? null) : $request->request->get('choice');
        if (!in_array($choice, ['yes', 'no'], true)) {
            return new JsonResponse(['error' => 'Vote invalide.'], Response::HTTP_BAD_REQUEST);
        }

        $voteCookie = 'qd_vote_'.$article->id()->toBase32();
        $alreadyVoted = $request->cookies->has($voteCookie);

        if (!$alreadyVoted) {
            $article->recordVote('yes' === $choice);
            $this->em->flush();
        }

        $yes = $article->helpfulYes();
        $no = $article->helpfulNo();
        $total = $yes + $no;

        $response = new JsonResponse([
            'alreadyVoted' => $alreadyVoted,
            'total' => $total,
            'yesPct' => $total > 0 ? (int) round(($yes / $total) * 100) : 0,
            'noPct' => $total > 0 ? (int) round(($no / $total) * 100) : 0,
        ]);

        if (!$alreadyVoted) {
            $response->headers->setCookie(
                Cookie::create($voteCookie, $choice, strtotime('+1 year'), '/', null, null, true, false, Cookie::SAMESITE_LAX)
            );
        }

        return $response;
    }
}
