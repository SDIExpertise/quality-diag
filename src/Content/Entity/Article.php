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

    public function __construct(
        #[ORM\Column(type: Types::INTEGER, nullable: true)]
        private ?int $legacyId,
        #[ORM\Column(type: Types::STRING, length: 160)]
        private string $slug,
        #[ORM\Column(type: Types::STRING, length: 255)]
        private string $title,
        #[ORM\Column(type: Types::TEXT)]
        private string $body,
        #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
        private ?string $coverImage,
        #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
        private \DateTimeImmutable $publishedAt,
        #[ORM\Column(type: Types::BOOLEAN)]
        private bool $published = true,
    ) {
        $this->id = new Ulid();
    }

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

    /** Résumé texte (sans HTML) pour les listes. */
    public function excerpt(int $length = 180): string
    {
        $text = trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags($this->body), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');

        return mb_strlen($text) > $length ? rtrim(mb_substr($text, 0, $length)).'…' : $text;
    }
}
