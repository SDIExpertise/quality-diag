<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\ContentPageRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: ContentPageRepository::class)]
#[ORM\Table(name: 'content_page')]
#[ORM\UniqueConstraint(name: 'content_page_slug_uniq', columns: ['slug'])]
#[ORM\UniqueConstraint(name: 'content_page_legacy_uniq', columns: ['legacy_id'])]
class ContentPage
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    public function __construct(
        #[ORM\Column(type: Types::INTEGER, nullable: true)]
        private ?int $legacyId = null,
        #[ORM\Column(type: Types::STRING, length: 160)]
        private string $slug = '',
        #[ORM\Column(type: Types::STRING, length: 255)]
        private string $title = '',
        #[ORM\Column(type: Types::TEXT)]
        private string $body = '',
        #[ORM\Column(type: Types::TEXT, nullable: true)]
        private ?string $metaDescription = null,
        #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
        private ?string $menuLabel = null,
    ) {
        $this->id = new Ulid();
    }

    public function setSlug(string $slug): void { $this->slug = $slug; }
    public function setTitle(string $title): void { $this->title = $title; }
    public function setBody(string $body): void { $this->body = $body; }
    public function setMetaDescription(?string $metaDescription): void { $this->metaDescription = $metaDescription; }
    public function setMenuLabel(?string $menuLabel): void { $this->menuLabel = $menuLabel; }

    public function update(string $slug, string $title, string $body, ?string $metaDescription, ?string $menuLabel): void
    {
        $this->slug = $slug;
        $this->title = $title;
        $this->body = $body;
        $this->metaDescription = $metaDescription;
        $this->menuLabel = $menuLabel;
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

    public function metaDescription(): ?string
    {
        return $this->metaDescription;
    }

    public function menuLabel(): ?string
    {
        return $this->menuLabel;
    }
}
