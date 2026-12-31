<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Content\Entity\Article;
use App\Content\Entity\ArticleRevision;
use App\Content\Entity\Category;
use App\Content\Entity\Tag;
use App\Content\Repository\ArticleRepository;
use App\Content\Repository\ArticleRevisionRepository;
use App\Content\Repository\CategoryRepository;
use App\Content\Repository\TagRepository;
use App\Content\Repository\TeamMemberRepository;
use App\Content\Service\HtmlToBlocksConverter;
use App\Content\Service\MediaUploader;
use Symfony\Component\HttpFoundation\File\Exception\FileException;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Csrf\CsrfTokenManagerInterface;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\String\Slugger\AsciiSlugger;
use Symfony\Component\Uid\Ulid;

#[Route('/admin/cms', name: 'cms_')]
#[IsGranted('ROLE_EDITOR')]
final class CmsArticleController extends AbstractController
{
    public function __construct(
        private readonly ArticleRepository $articles,
        private readonly ArticleRevisionRepository $revisions,
        private readonly CategoryRepository $categories,
        private readonly TagRepository $tags,
        private readonly TeamMemberRepository $teamMembers,
        private readonly MediaUploader $mediaUploader,
        private readonly HtmlToBlocksConverter $htmlToBlocks,
        private readonly EntityManagerInterface $em,
        private readonly CsrfTokenManagerInterface $csrfTokenManager,
    ) {
    }

    private const PER_PAGE = 25;

    #[Route('/articles', name: 'article_list', methods: ['GET'])]
    public function list(Request $request): Response
    {
        $status = $request->query->getString('status', '');
        $search = $request->query->getString('q', '');
        $categoryId = $request->query->getString('category', '');
        $authorId = $request->query->getString('author', '');
        $sort = $request->query->getString('sort', 'publishedAt');
        $direction = $request->query->getString('dir', 'DESC');
        $page = max(1, $request->query->getInt('page', 1));

        $result = $this->articles->searchAdmin(
            status: $status !== '' ? $status : null,
            search: $search !== '' ? $search : null,
            categoryId: $categoryId !== '' ? $categoryId : null,
            authorId: $authorId !== '' ? $authorId : null,
            sort: $sort,
            direction: $direction,
            page: $page,
            perPage: self::PER_PAGE,
        );

        $counts = [
            'all' => count($this->articles->findAll()),
            'published' => count($this->articles->findByStatus(Article::STATUS_PUBLISHED)),
            'draft' => count($this->articles->findByStatus(Article::STATUS_DRAFT)),
            'scheduled' => count($this->articles->findByStatus(Article::STATUS_SCHEDULED)),
            'archived' => count($this->articles->findByStatus(Article::STATUS_ARCHIVED)),
        ];

        return $this->render('backoffice/cms/list.html.twig', [
            'articles' => $result['items'],
            'total' => $result['total'],
            'page' => $page,
            'perPage' => self::PER_PAGE,
            'pages' => max(1, (int) ceil($result['total'] / self::PER_PAGE)),
            'counts' => $counts,
            'currentStatus' => $status,
            'search' => $search,
            'currentCategory' => $categoryId,
            'currentAuthor' => $authorId,
            'currentSort' => $sort,
            'currentDirection' => $direction,
            'categories' => $this->categories->findRoots(),
            'authors' => $this->teamMembers->findAll(),
            'csrf_bulk' => $this->csrfTokenManager->getToken('cms_bulk')->getValue(),
        ]);
    }

    /**
     * Actions groupées : publier, archiver, supprimer.
     */
    #[Route('/articles/bulk', name: 'article_bulk', methods: ['POST'])]
    #[IsGranted('ROLE_CHIEF_EDITOR')]
    public function bulk(Request $request): Response
    {
        if (!$this->isCsrfTokenValid('cms_bulk', $request->request->getString('_token'))) {
            throw $this->createAccessDeniedException('Token invalide.');
        }

        /** @var array<int, string> $ids */
        $ids = $request->request->all('ids');
        $action = $request->request->getString('action');

        if ($ids === [] || !in_array($action, ['publish', 'archive', 'delete'], true)) {
            return $this->redirectToRoute('cms_article_list');
        }

        $articles = $this->articles->createQueryBuilder('a')
            ->where('a.id IN (:ids)')
            ->setParameter('ids', $ids)
            ->getQuery()->getResult();

        foreach ($articles as $article) {
            match ($action) {
                'publish' => $article->publish(),
                'archive' => $article->archive(),
                'delete' => $this->em->remove($article),
            };
        }

        $this->em->flush();

        return $this->redirectToRoute('cms_article_list');
    }

    #[Route('/article/new', name: 'article_new', methods: ['GET'])]
    public function new(): Response
    {
        $article = new Article();
        $article->setStatus(Article::STATUS_DRAFT);
        $this->em->persist($article);
        $this->em->flush();

        return $this->redirectToRoute('cms_article_edit', ['id' => $article->id()]);
    }

    #[Route('/article/{id}/edit', name: 'article_edit', methods: ['GET'])]
    public function edit(string $id): Response
    {
        $article = $this->findArticleOrThrow($id);

        return $this->render('backoffice/cms/editor.html.twig', [
            'article' => $article,
            'categories' => $this->categories->findRoots(),
            'tags' => $this->tags->findAllOrdered(),
            'revisions' => $this->revisions->findByArticle($article, 10),
            'csrf_token' => $this->csrfTokenManager->getToken('cms_save')->getValue(),
        ]);
    }

    #[Route('/article/{id}/save', name: 'article_save', methods: ['POST'])]
    public function save(string $id, Request $request): JsonResponse
    {
        if (!$this->isCsrfTokenValid('cms_save', $request->headers->get('X-CSRF-Token') ?? '')) {
            return $this->json(['error' => 'Token invalide.'], Response::HTTP_FORBIDDEN);
        }

        $article = $this->findArticleOrThrow($id);
        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            return $this->json(['error' => 'Payload invalide.'], Response::HTTP_BAD_REQUEST);
        }

        // Snapshot avant modification (autosave ne crée pas de révision)
        $isManualSave = (bool) ($data['manual'] ?? false);
        if ($isManualSave) {
            $this->em->persist(new ArticleRevision($article, $this->getUser()?->getUserIdentifier()));
        }

        $this->applyPayload($article, $data);
        $this->em->flush();

        return $this->json([
            'savedAt' => (new \DateTimeImmutable())->format(\DateTimeInterface::ATOM),
            'status' => $article->status(),
            'readingTime' => $article->readingTime(),
        ]);
    }

    #[Route('/article/{id}/publish', name: 'article_publish', methods: ['POST'])]
    #[IsGranted('ROLE_CHIEF_EDITOR')]
    public function publish(string $id, Request $request): JsonResponse
    {
        if (!$this->isCsrfTokenValid('cms_save', $request->headers->get('X-CSRF-Token') ?? '')) {
            return $this->json(['error' => 'Token invalide.'], Response::HTTP_FORBIDDEN);
        }

        $article = $this->findArticleOrThrow($id);
        $data = json_decode($request->getContent(), true) ?? [];

        if (is_array($data)) {
            $this->applyPayload($article, $data);
        }

        $scheduledAt = isset($data['scheduledAt']) ? new \DateTimeImmutable($data['scheduledAt']) : null;
        if ($scheduledAt !== null && $scheduledAt > new \DateTimeImmutable()) {
            $article->schedule($scheduledAt);
        } else {
            if ($article->publishedAt() <= new \DateTimeImmutable('1970-01-02')) {
                $article->setPublishedAt(new \DateTimeImmutable());
            }
            $article->publish();
        }

        $this->em->persist(new ArticleRevision($article, $this->getUser()?->getUserIdentifier()));
        $this->em->flush();

        return $this->json([
            'status' => $article->status(),
            'publishedAt' => $article->publishedAt()->format(\DateTimeInterface::ATOM),
        ]);
    }

    #[Route('/article/{id}/unpublish', name: 'article_unpublish', methods: ['POST'])]
    #[IsGranted('ROLE_CHIEF_EDITOR')]
    public function unpublish(string $id, Request $request): JsonResponse
    {
        if (!$this->isCsrfTokenValid('cms_save', $request->headers->get('X-CSRF-Token') ?? '')) {
            return $this->json(['error' => 'Token invalide.'], Response::HTTP_FORBIDDEN);
        }

        $article = $this->findArticleOrThrow($id);
        $target = $request->query->getString('target', Article::STATUS_DRAFT);

        if ($target === Article::STATUS_ARCHIVED) {
            $article->archive();
        } else {
            $article->unpublish();
        }

        $this->em->flush();

        return $this->json(['status' => $article->status()]);
    }

    #[Route('/article/{id}/archive', name: 'article_archive', methods: ['POST'])]
    #[IsGranted('ROLE_CHIEF_EDITOR')]
    public function archive(string $id, Request $request): JsonResponse
    {
        if (!$this->isCsrfTokenValid('cms_save', $request->headers->get('X-CSRF-Token') ?? '')) {
            return $this->json(['error' => 'Token invalide.'], Response::HTTP_FORBIDDEN);
        }

        $article = $this->findArticleOrThrow($id);
        $article->archive();
        $this->em->flush();

        return $this->json(['status' => $article->status()]);
    }

    #[Route('/article/{id}/delete', name: 'article_delete', methods: ['POST'])]
    #[IsGranted('ROLE_CHIEF_EDITOR')]
    public function delete(string $id, Request $request): Response
    {
        if (!$this->isCsrfTokenValid('cms_delete_'.$id, $request->request->getString('_token'))) {
            return $this->json(['error' => 'Token invalide.'], Response::HTTP_FORBIDDEN);
        }

        $article = $this->findArticleOrThrow($id);
        $this->em->remove($article);
        $this->em->flush();

        return $this->redirectToRoute('cms_article_list');
    }

    #[Route('/article/{id}/preview', name: 'article_preview', methods: ['GET'])]
    public function preview(string $id): Response
    {
        $article = $this->findArticleOrThrow($id);

        return $this->render('backoffice/cms/preview.html.twig', [
            'article' => $article,
        ]);
    }

    #[Route('/article/{id}/migrate-legacy', name: 'article_migrate_legacy', methods: ['POST'])]
    public function migrateLegacy(string $id, Request $request): JsonResponse
    {
        if (!$this->isCsrfTokenValid('cms_save', $request->headers->get('X-CSRF-Token') ?? '')) {
            return $this->json(['error' => 'Token invalide.'], Response::HTTP_FORBIDDEN);
        }

        $article = $this->findArticleOrThrow($id);

        if (!$article->isBlockEditor() && $article->body() !== '') {
            $blocks = $this->htmlToBlocks->convert($article->body());
            $article->setBodyBlocks($blocks);
            $article->setBodyFormat('json');
            $article->setReadingTime($this->estimateReadingTime($blocks));
            $this->em->persist(new ArticleRevision($article, $this->getUser()?->getUserIdentifier()));
            $this->em->flush();
        }

        return $this->json([
            'blocks' => $article->bodyBlocks(),
            'migratedAt' => (new \DateTimeImmutable())->format(\DateTimeInterface::ATOM),
        ]);
    }

    #[Route('/upload/image', name: 'upload_image', methods: ['POST'])]
    public function uploadImage(Request $request): JsonResponse
    {
        if (!$this->isCsrfTokenValid('cms_save', $request->headers->get('X-CSRF-Token') ?? '')) {
            return $this->json(['success' => 0, 'error' => 'Token invalide.'], Response::HTTP_FORBIDDEN);
        }

        /** @var UploadedFile|null $file */
        $file = $request->files->get('image');
        if (!$file instanceof UploadedFile) {
            return $this->json(['success' => 0, 'error' => 'Aucun fichier reçu.'], Response::HTTP_BAD_REQUEST);
        }

        try {
            $media = $this->mediaUploader->upload($file, $this->getUser()?->getUserIdentifier());
        } catch (FileException $e) {
            return $this->json(['success' => 0, 'error' => $e->getMessage()], Response::HTTP_BAD_REQUEST);
        }

        return $this->json([
            'success' => 1,
            'file' => ['url' => $media->url()],
        ]);
    }

    private function applyPayload(Article $article, array $data): void
    {
        if (isset($data['title'])) {
            $article->setTitle((string) $data['title']);
        }

        if (isset($data['slug'])) {
            $slug = trim((string) $data['slug']);
            if ($slug === '') {
                $slug = (new AsciiSlugger('fr'))->slug($article->title())->lower()->toString();
            }
            $article->setSlug($slug);
        }

        if (isset($data['blocks']) && is_array($data['blocks'])) {
            $article->setBodyBlocks($data['blocks']);
            $article->setBodyFormat('json');
            // Recalculate reading time from text content
            $article->setReadingTime($this->estimateReadingTime($data['blocks']));
        }

        if (array_key_exists('excerpt', $data)) {
            $article->setCustomExcerpt($data['excerpt'] !== '' ? (string) $data['excerpt'] : null);
        }

        if (array_key_exists('coverImage', $data)) {
            $article->setCoverImage($data['coverImage'] !== '' ? (string) $data['coverImage'] : null);
        }

        if (array_key_exists('featureImageAlt', $data)) {
            $article->setFeatureImageAlt($data['featureImageAlt'] !== '' ? (string) $data['featureImageAlt'] : null);
        }

        if (array_key_exists('featured', $data)) {
            $article->setFeatured((bool) $data['featured']);
        }

        // SEO
        if (array_key_exists('metaTitle', $data)) {
            $article->setMetaTitle($data['metaTitle'] !== '' ? (string) $data['metaTitle'] : null);
        }
        if (array_key_exists('metaDescription', $data)) {
            $article->setMetaDescription($data['metaDescription'] !== '' ? (string) $data['metaDescription'] : null);
        }
        if (array_key_exists('canonicalUrl', $data)) {
            $article->setCanonicalUrl($data['canonicalUrl'] !== '' ? (string) $data['canonicalUrl'] : null);
        }
        if (array_key_exists('noindex', $data)) {
            $article->setNoindex((bool) $data['noindex']);
        }

        // OG
        if (array_key_exists('ogImage', $data)) {
            $article->setOgImage($data['ogImage'] !== '' ? (string) $data['ogImage'] : null);
        }
        if (array_key_exists('ogTitle', $data)) {
            $article->setOgTitle($data['ogTitle'] !== '' ? (string) $data['ogTitle'] : null);
        }
        if (array_key_exists('ogDescription', $data)) {
            $article->setOgDescription($data['ogDescription'] !== '' ? (string) $data['ogDescription'] : null);
        }

        // Publication
        if (isset($data['publishedAt'])) {
            try {
                $article->setPublishedAt(new \DateTimeImmutable((string) $data['publishedAt']));
            } catch (\Exception) {
            }
        }

        // Catégorie
        if (array_key_exists('categoryId', $data)) {
            $catId = $data['categoryId'];
            if ($catId === null || $catId === '') {
                $article->setCategory(null);
            } else {
                $cat = $this->em->find(Category::class, $catId);
                $article->setCategory($cat instanceof Category ? $cat : null);
            }
        }

        // Tags
        if (isset($data['tagIds']) && is_array($data['tagIds'])) {
            foreach ($article->tags()->toArray() as $t) {
                $article->removeTag($t);
            }
            foreach ($data['tagIds'] as $tagId) {
                $tag = $this->em->find(Tag::class, $tagId);
                if ($tag instanceof Tag) {
                    $article->addTag($tag);
                }
            }
        }
    }

    /** @param array<int, mixed> $blocks */
    private function estimateReadingTime(array $blocks): int
    {
        $words = 0;
        foreach ($blocks as $block) {
            if (!is_array($block)) {
                continue;
            }
            $data = $block['data'] ?? [];
            if (!is_array($data)) {
                continue;
            }
            $text = '';
            foreach (['text', 'caption', 'code'] as $key) {
                $text .= ' '.($data[$key] ?? '');
            }
            if (isset($data['items']) && is_array($data['items'])) {
                foreach ($data['items'] as $item) {
                    $text .= ' '.(is_array($item) ? ($item['content'] ?? '') : $item);
                }
            }
            $words += count(preg_split('/\s+/', strip_tags(trim($text))) ?: []);
        }

        return max(1, (int) round($words / 200));
    }

    private function findArticleOrThrow(string $id): Article
    {
        try {
            $ulid = Ulid::fromString($id);
        } catch (\InvalidArgumentException) {
            throw $this->createNotFoundException('Article introuvable.');
        }

        $article = $this->articles->find($ulid);
        if (!$article instanceof Article) {
            throw $this->createNotFoundException('Article introuvable.');
        }

        return $article;
    }
}
