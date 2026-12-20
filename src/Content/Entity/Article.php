<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\ArticleRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: ArticleRepository::class)]
#[ORM\Table(name: 'article')]
#[ORM\UniqueConstraint(name: 'article_slug_uniq', columns: ['slug'])]
#[ORM\UniqueConstraint(name: 'article_legacy_uniq', columns: ['legacy_id'])]
class Article
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: TeamMember::class)]
    #[ORM\JoinColumn(name: 'author_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?TeamMember $author = null;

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
    }

    public function setSlug(string $slug): void { $this->slug = $slug; }
    public function setTitle(string $title): void { $this->title = $title; }
    public function setBody(string $body): void { $this->body = $body; }
    public function setCoverImage(?string $coverImage): void { $this->coverImage = $coverImage; }
    public function setPublishedAt(\DateTimeImmutable $publishedAt): void { $this->publishedAt = $publishedAt; }
    public function setPublished(bool $published): void { $this->published = $published; }
    public function author(): ?TeamMember { return $this->author; }
    public function setAuthor(?TeamMember $author): void { $this->author = $author; }
    public function isAiAssisted(): bool { return $this->aiAssisted; }
    public function setAiAssisted(bool $aiAssisted): void { $this->aiAssisted = $aiAssisted; }

    public function update(string $slug, string $title, string $body, ?string $coverImage, \DateTimeImmutable $publishedAt, bool $published): void
    {
        $this->slug = $slug;
        $this->title = $title;
        $this->body = $body;
        $this->coverImage = $coverImage;
        $this->publishedAt = $publishedAt;
        $this->published = $published;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function slug(): string
    {
        return $this->slug;
    }

    public function title(): string
    {
        return $this->title;
    }

    public function body(): string
    {
        return $this->body;
    }

    public function coverImage(): ?string
    {
        return $this->coverImage;
    }

    public function publishedAt(): \DateTimeImmutable
    {
        return $this->publishedAt;
    }

    public function isPublished(): bool
    {
        return $this->published;
    }

    public function helpfulYes(): int
    {
        return $this->helpfulYes;
    }

    public function helpfulNo(): int
    {
        return $this->helpfulNo;
    }

    public function recordVote(bool $helpful): void
    {
        if ($helpful) {
            ++$this->helpfulYes;
        } else {
            ++$this->helpfulNo;
        }
    }

    /** Résumé texte (sans HTML) pour les listes. */
    public function excerpt(int $length = 180): string
    {
        $text = trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags($this->body), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');

        return mb_strlen($text) > $length ? rtrim(mb_substr($text, 0, $length)).'…' : $text;
    }
}
