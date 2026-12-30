<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\CategoryRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: CategoryRepository::class)]
#[ORM\Table(name: 'article_category')]
#[ORM\UniqueConstraint(name: 'article_category_slug_uniq', columns: ['slug'])]
class Category implements \Stringable
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: self::class)]
    #[ORM\JoinColumn(name: 'parent_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?Category $parent = null;

    #[ORM\Column(type: Types::STRING, length: 120)]
    private string $name = '';

    #[ORM\Column(type: Types::STRING, length: 160)]
    private string $slug = '';

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $description = null;

    #[ORM\Column(type: Types::INTEGER, options: ['default' => 0])]
    private int $position = 0;

    public function __construct(string $name = '', string $slug = '')
    {
        $this->id = new Ulid();
        $this->name = $name;
        $this->slug = $slug;
    }

    public function id(): Ulid { return $this->id; }
    public function name(): string { return $this->name; }
    public function setName(string $name): void { $this->name = $name; }
    public function slug(): string { return $this->slug; }
    public function setSlug(string $slug): void { $this->slug = $slug; }
    public function description(): ?string { return $this->description; }
    public function setDescription(?string $description): void { $this->description = $description; }
    public function parent(): ?Category { return $this->parent; }
    public function setParent(?Category $parent): void { $this->parent = $parent; }
    public function position(): int { return $this->position; }
    public function setPosition(int $position): void { $this->position = $position; }

    public function __toString(): string { return $this->name; }
}
