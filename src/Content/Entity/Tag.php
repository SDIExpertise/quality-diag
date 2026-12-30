<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\TagRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: TagRepository::class)]
#[ORM\Table(name: 'article_tag_entity')]
#[ORM\UniqueConstraint(name: 'article_tag_slug_uniq', columns: ['slug'])]
class Tag implements \Stringable
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 100)]
    private string $name = '';

    #[ORM\Column(type: Types::STRING, length: 120)]
    private string $slug = '';

    /** @var Collection<int, Article> */
    #[ORM\ManyToMany(targetEntity: Article::class, mappedBy: 'tags')]
    private Collection $articles;

    public function __construct(string $name = '', string $slug = '')
    {
        $this->id = new Ulid();
        $this->name = $name;
        $this->slug = $slug;
        $this->articles = new ArrayCollection();
    }

    public function id(): Ulid { return $this->id; }
    public function name(): string { return $this->name; }
    public function setName(string $name): void { $this->name = $name; }
    public function slug(): string { return $this->slug; }
    public function setSlug(string $slug): void { $this->slug = $slug; }

    /** @return Collection<int, Article> */
    public function articles(): Collection { return $this->articles; }

    public function __toString(): string { return $this->name; }
}
