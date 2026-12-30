<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\ArticleRevisionRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: ArticleRevisionRepository::class)]
#[ORM\Table(name: 'article_revision')]
class ArticleRevision
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: Article::class)]
    #[ORM\JoinColumn(name: 'article_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private Article $article;

    #[ORM\Column(type: Types::STRING, length: 255)]
    private string $title = '';

    #[ORM\Column(type: Types::STRING, length: 20)]
    private string $bodyFormat = 'markdown';

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $body = null;

    /** @var array<int, mixed> */
    #[ORM\Column(type: Types::JSON, options: ['default' => '[]'])]
    private array $bodyBlocks = [];

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $createdBy = null;

    public function __construct(Article $article, string $createdBy = null)
    {
        $this->id = new Ulid();
        $this->article = $article;
        $this->title = $article->title();
        $this->bodyFormat = $article->bodyFormat();
        $this->body = $article->isBlockEditor() ? null : $article->body();
        $this->bodyBlocks = $article->isBlockEditor() ? $article->bodyBlocks() : [];
        $this->createdAt = new \DateTimeImmutable();
        $this->createdBy = $createdBy;
    }

    public function id(): Ulid { return $this->id; }
    public function article(): Article { return $this->article; }
    public function title(): string { return $this->title; }
    public function bodyFormat(): string { return $this->bodyFormat; }
    public function body(): ?string { return $this->body; }

    /** @return array<int, mixed> */
    public function bodyBlocks(): array { return $this->bodyBlocks; }

    public function createdAt(): \DateTimeImmutable { return $this->createdAt; }
    public function createdBy(): ?string { return $this->createdBy; }
}
