<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\MediaRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: MediaRepository::class)]
#[ORM\Table(name: 'cms_media')]
#[ORM\UniqueConstraint(name: 'cms_media_filename_uniq', columns: ['filename'])]
class Media
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 190)]
    private string $filename;

    #[ORM\Column(name: 'original_name', type: Types::STRING, length: 255)]
    private string $originalName;

    #[ORM\Column(name: 'mime_type', type: Types::STRING, length: 100)]
    private string $mimeType;

    #[ORM\Column(type: Types::STRING, length: 10)]
    private string $extension;

    #[ORM\Column(name: 'size_bytes', type: Types::INTEGER)]
    private int $sizeBytes;

    #[ORM\Column(type: Types::INTEGER, nullable: true)]
    private ?int $width = null;

    #[ORM\Column(type: Types::INTEGER, nullable: true)]
    private ?int $height = null;

    #[ORM\Column(name: 'alt_text', type: Types::STRING, length: 500, nullable: true)]
    private ?string $altText = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $caption = null;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $credit = null;

    #[ORM\Column(name: 'uploaded_by', type: Types::STRING, length: 255, nullable: true)]
    private ?string $uploadedBy = null;

    #[ORM\Column(name: 'url_override', type: Types::STRING, length: 500, nullable: true)]
    private ?string $urlOverride = null;

    #[ORM\Column(name: 'created_at', type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    public function __construct(
        string $filename,
        string $originalName,
        string $mimeType,
        string $extension,
        int $sizeBytes,
        ?int $width = null,
        ?int $height = null,
        ?string $uploadedBy = null,
    ) {
        $this->id = new Ulid();
        $this->filename = $filename;
        $this->originalName = $originalName;
        $this->mimeType = $mimeType;
        $this->extension = $extension;
        $this->sizeBytes = $sizeBytes;
        $this->width = $width;
        $this->height = $height;
        $this->uploadedBy = $uploadedBy;
        $this->createdAt = new \DateTimeImmutable();
    }

    public function id(): Ulid { return $this->id; }
    public function filename(): string { return $this->filename; }
    public function originalName(): string { return $this->originalName; }
    public function mimeType(): string { return $this->mimeType; }
    public function extension(): string { return $this->extension; }
    public function sizeBytes(): int { return $this->sizeBytes; }
    public function width(): ?int { return $this->width; }
    public function height(): ?int { return $this->height; }
    public function altText(): ?string { return $this->altText; }
    public function caption(): ?string { return $this->caption; }
    public function credit(): ?string { return $this->credit; }
    public function uploadedBy(): ?string { return $this->uploadedBy; }
    public function createdAt(): \DateTimeImmutable { return $this->createdAt; }

    public function setAltText(?string $altText): void { $this->altText = $altText; }
    public function setCaption(?string $caption): void { $this->caption = $caption; }
    public function setCredit(?string $credit): void { $this->credit = $credit; }
    public function setUrlOverride(?string $url): void { $this->urlOverride = $url; }

    public function url(): string
    {
        return $this->urlOverride ?? '/uploads/cms/'.$this->filename;
    }

    public function isImage(): bool
    {
        return str_starts_with($this->mimeType, 'image/');
    }
}
