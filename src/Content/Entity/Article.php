<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\ArticleRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: ArticleRepository::class)]
#[ORM\Table(name: 'article')]
#[ORM\UniqueConstraint(name: 'article_slug_uniq', columns: ['slug'])]
#[ORM\UniqueConstraint(name: 'article_legacy_uniq', columns: ['legacy_id'])]
class Article
{
    public const STATUS_DRAFT = 'draft';
    public const STATUS_PUBLISHED = 'published';
    public const STATUS_SCHEDULED = 'scheduled';
    public const STATUS_ARCHIVED = 'archived';

    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: TeamMember::class)]
    #[ORM\JoinColumn(name: 'author_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?TeamMember $author = null;

    #[ORM\ManyToOne(targetEntity: Category::class)]
    #[ORM\JoinColumn(name: 'category_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?Category $category = null;

    /** @var Collection<int, Tag> */
    #[ORM\ManyToMany(targetEntity: Tag::class, inversedBy: 'articles')]
    #[ORM\JoinTable(name: 'article_tag')]
    private Collection $tags;

    // --- Contenu structuré ---

    #[ORM\Column(type: Types::STRING, length: 20, options: ['default' => 'markdown'])]
    private string $bodyFormat = 'markdown';

    /** @var array<int, mixed> JSON blocks (EditorJS output) */
    #[ORM\Column(type: Types::JSON, options: ['default' => '[]'])]
    private array $bodyBlocks = [];

    // --- Statut éditorial ---

    #[ORM\Column(type: Types::STRING, length: 20, options: ['default' => 'draft'])]
    private string $status = self::STATUS_DRAFT;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $scheduledAt = null;

    // --- Métadonnées éditoriales ---

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $excerpt = null;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $featureImageAlt = null;

    #[ORM\Column(type: Types::INTEGER, options: ['default' => 0])]
    private int $readingTime = 0;

    #[ORM\Column(type: Types::BOOLEAN, options: ['default' => false])]
    private bool $featured = false;

    // --- SEO ---

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $metaTitle = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $metaDescription = null;

    #[ORM\Column(type: Types::STRING, length: 500, nullable: true)]
    private ?string $canonicalUrl = null;

    #[ORM\Column(type: Types::BOOLEAN, options: ['default' => false])]
    private bool $noindex = false;

    // --- Réseaux sociaux ---

    #[ORM\Column(type: Types::STRING, length: 500, nullable: true)]
    private ?string $ogImage = null;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $ogTitle = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $ogDescription = null;

    public function __construct(
        #[ORM\Column(type: Types::INTEGER, nullable: true)]
        private ?int $legacyId = null,
        #[ORM\Column(type: Types::STRING, length: 160)]
        private string $slug = '',
        #[ORM\Column(type: Types::STRING, length: 255)]
        private string $title = '',
        #[ORM\Column(type: Types::TEXT)]
        private string $body = '',
        #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
        private ?string $coverImage = null,
        #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
        private \DateTimeImmutable $publishedAt = new \DateTimeImmutable(),
        #[ORM\Column(type: Types::BOOLEAN)]
        private bool $published = true,
        #[ORM\Column(name: 'helpful_yes', type: Types::INTEGER, options: ['default' => 0])]
        private int $helpfulYes = 0,
        #[ORM\Column(name: 'helpful_no', type: Types::INTEGER, options: ['default' => 0])]
        private int $helpfulNo = 0,
        #[ORM\Column(name: 'ai_assisted', type: Types::BOOLEAN, options: ['default' => false])]
        private bool $aiAssisted = false,
    ) {
        $this->id = new Ulid();
        $this->tags = new ArrayCollection();
        // Synchroniser status depuis published pour les anciens enregistrements
        $this->status = $published ? self::STATUS_PUBLISHED : self::STATUS_DRAFT;
    }

    // --- Identité ---

    public function id(): Ulid { return $this->id; }
    public function slug(): string { return $this->slug; }
    public function setSlug(string $slug): void { $this->slug = $slug; }
    public function title(): string { return $this->title; }
    public function setTitle(string $title): void { $this->title = $title; }

    // --- Contenu ---

    public function body(): string { return $this->body; }
    public function setBody(string $body): void { $this->body = $body; }
    public function bodyFormat(): string { return $this->bodyFormat; }
    public function setBodyFormat(string $format): void { $this->bodyFormat = $format; }

    /** @return array<int, mixed> */
    public function bodyBlocks(): array { return $this->bodyBlocks; }

    /** @param array<int, mixed> $blocks */
    public function setBodyBlocks(array $blocks): void { $this->bodyBlocks = $blocks; }

    public function isBlockEditor(): bool { return $this->bodyFormat === 'json'; }

    // --- Couverture ---

    public function coverImage(): ?string { return $this->coverImage; }
    public function setCoverImage(?string $coverImage): void { $this->coverImage = $coverImage; }
    public function featureImageAlt(): ?string { return $this->featureImageAlt; }
    public function setFeatureImageAlt(?string $alt): void { $this->featureImageAlt = $alt; }

    // --- Statut ---

    public function status(): string { return $this->status; }

    public function setStatus(string $status): void
    {
        $this->status = $status;
        $this->published = ($status === self::STATUS_PUBLISHED);
    }

    public function publish(): void { $this->setStatus(self::STATUS_PUBLISHED); }
    public function unpublish(): void { $this->setStatus(self::STATUS_DRAFT); }
    public function archive(): void { $this->setStatus(self::STATUS_ARCHIVED); }

    public function isArchived(): bool { return $this->status === self::STATUS_ARCHIVED; }

    public function schedule(\DateTimeImmutable $at): void
    {
        $this->status = self::STATUS_SCHEDULED;
        $this->scheduledAt = $at;
        $this->published = false;
    }

    public function isPublished(): bool { return $this->status === self::STATUS_PUBLISHED; }
    public function isDraft(): bool { return $this->status === self::STATUS_DRAFT; }
    public function isScheduled(): bool { return $this->status === self::STATUS_SCHEDULED; }

    // Rétrocompat EasyAdmin (ne pas supprimer tant que ArticleCrudController l'utilise)
    public function setPublished(bool $published): void { $this->setStatus($published ? self::STATUS_PUBLISHED : self::STATUS_DRAFT); }

    // --- Dates ---

    public function publishedAt(): \DateTimeImmutable { return $this->publishedAt; }
    public function setPublishedAt(\DateTimeImmutable $publishedAt): void { $this->publishedAt = $publishedAt; }
    public function scheduledAt(): ?\DateTimeImmutable { return $this->scheduledAt; }

    // --- Auteur & Organisation ---

    public function author(): ?TeamMember { return $this->author; }
    public function setAuthor(?TeamMember $author): void { $this->author = $author; }
    public function category(): ?Category { return $this->category; }
    public function setCategory(?Category $category): void { $this->category = $category; }

    /** @return Collection<int, Tag> */
    public function tags(): Collection { return $this->tags; }

    public function addTag(Tag $tag): void
    {
        if (!$this->tags->contains($tag)) {
            $this->tags->add($tag);
        }
    }

    public function removeTag(Tag $tag): void { $this->tags->removeElement($tag); }

    // --- Métadonnées ---

    public function readingTime(): int { return $this->readingTime; }
    public function setReadingTime(int $minutes): void { $this->readingTime = $minutes; }
    public function isFeatured(): bool { return $this->featured; }
    public function setFeatured(bool $featured): void { $this->featured = $featured; }

    // --- Extrait ---

    public function excerpt(int $length = 180): string
    {
        if ($this->excerpt !== null && $this->excerpt !== '') {
            return $this->excerpt;
        }

        $source = $this->body;
        $text = trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags($source), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');

        return mb_strlen($text) > $length ? rtrim(mb_substr($text, 0, $length)).'…' : $text;
    }

    public function customExcerpt(): ?string { return $this->excerpt; }
    public function setCustomExcerpt(?string $excerpt): void { $this->excerpt = $excerpt; }

    // --- SEO ---

    public function metaTitle(): ?string { return $this->metaTitle; }
    public function setMetaTitle(?string $metaTitle): void { $this->metaTitle = $metaTitle; }
    public function effectiveMetaTitle(): string { return $this->metaTitle ?? $this->title; }

    public function metaDescription(): ?string { return $this->metaDescription; }
    public function setMetaDescription(?string $desc): void { $this->metaDescription = $desc; }
    public function effectiveMetaDescription(): string { return $this->metaDescription ?? $this->excerpt(160); }

    public function canonicalUrl(): ?string { return $this->canonicalUrl; }
    public function setCanonicalUrl(?string $url): void { $this->canonicalUrl = $url; }
    public function isNoindex(): bool { return $this->noindex; }
    public function setNoindex(bool $noindex): void { $this->noindex = $noindex; }

    // --- Open Graph ---

    public function ogImage(): ?string { return $this->ogImage; }
    public function setOgImage(?string $url): void { $this->ogImage = $url; }
    public function ogTitle(): ?string { return $this->ogTitle; }
    public function setOgTitle(?string $title): void { $this->ogTitle = $title; }
    public function ogDescription(): ?string { return $this->ogDescription; }
    public function setOgDescription(?string $desc): void { $this->ogDescription = $desc; }
    public function effectiveOgImage(): ?string { return $this->ogImage ?? $this->coverImage; }
    public function effectiveOgTitle(): string { return $this->ogTitle ?? $this->effectiveMetaTitle(); }

    // --- IA & votes ---

    public function isAiAssisted(): bool { return $this->aiAssisted; }
    public function setAiAssisted(bool $aiAssisted): void { $this->aiAssisted = $aiAssisted; }
    public function helpfulYes(): int { return $this->helpfulYes; }
    public function helpfulNo(): int { return $this->helpfulNo; }

    public function recordVote(bool $helpful): void
    {
        if ($helpful) {
            ++$this->helpfulYes;
        } else {
            ++$this->helpfulNo;
        }
    }

    // --- Mise à jour groupée ---

    public function update(string $slug, string $title, string $body, ?string $coverImage, \DateTimeImmutable $publishedAt, bool $published): void
    {
        $this->slug = $slug;
        $this->title = $title;
        $this->body = $body;
        $this->coverImage = $coverImage;
        $this->publishedAt = $publishedAt;
        $this->setPublished($published);
    }
}
