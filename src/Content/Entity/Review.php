<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\ReviewRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: ReviewRepository::class)]
#[ORM\Table(name: 'review')]
#[ORM\UniqueConstraint(name: 'review_legacy_uniq', columns: ['legacy_id'])]
class Review
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    public function __construct(
        #[ORM\Column(type: Types::INTEGER, nullable: true)]
        private ?int $legacyId = null,
        #[ORM\Column(type: Types::STRING, length: 100)]
        private string $author = '',
        #[ORM\Column(type: Types::SMALLINT)]
        private int $rating = 5,
        #[ORM\Column(type: Types::TEXT)]
        private string $comment = '',
        #[ORM\Column(type: Types::DATE_IMMUTABLE)]
        private \DateTimeImmutable $reviewedOn = new \DateTimeImmutable(),
        #[ORM\Column(type: Types::STRING, length: 50, nullable: true)]
        private ?string $source = 'Google',
        #[ORM\Column(type: Types::BOOLEAN)]
        private bool $active = true,
    ) {
        if ($rating < 1 || $rating > 5) {
            throw new \InvalidArgumentException('Rating must be between 1 and 5.');
        }
        $this->id = new Ulid();
    }

    public function setAuthor(string $author): void { $this->author = $author; }
    public function setRating(int $rating): void { $this->rating = max(1, min(5, $rating)); }
    public function setComment(string $comment): void { $this->comment = $comment; }
    public function setReviewedOn(\DateTimeImmutable $reviewedOn): void { $this->reviewedOn = $reviewedOn; }
    public function setSource(?string $source): void { $this->source = $source; }
    public function setActive(bool $active): void { $this->active = $active; }

    public function update(string $author, int $rating, string $comment, \DateTimeImmutable $reviewedOn): void
    {
        $this->author = $author;
        $this->rating = $rating;
        $this->comment = $comment;
        $this->reviewedOn = $reviewedOn;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function author(): string
    {
        return $this->author;
    }

    public function rating(): int
    {
        return $this->rating;
    }

    public function comment(): string
    {
        return $this->comment;
    }

    public function reviewedOn(): \DateTimeImmutable
    {
        return $this->reviewedOn;
    }

    public function source(): ?string
    {
        return $this->source;
    }

    public function isActive(): bool
    {
        return $this->active;
    }
}
