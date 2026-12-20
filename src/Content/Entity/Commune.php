<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\CommuneRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: CommuneRepository::class)]
#[ORM\Table(name: 'commune')]
#[ORM\UniqueConstraint(name: 'commune_slug_uniq', columns: ['slug'])]
#[ORM\UniqueConstraint(name: 'commune_legacy_uniq', columns: ['legacy_id'])]
class Commune
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    public function __construct(
        #[ORM\Column(type: Types::INTEGER, nullable: true)]
        private ?int $legacyId = null,
        #[ORM\Column(type: Types::STRING, length: 160)]
        private string $slug = '',
        #[ORM\Column(type: Types::STRING, length: 120)]
        private string $name = '',
        #[ORM\Column(type: Types::STRING, length: 10)]
        private string $postalCode = '',
        #[ORM\Column(type: Types::TEXT)]
        private string $description = '',
        #[ORM\Column(type: Types::FLOAT, nullable: true)]
        private ?float $latitude = null,
        #[ORM\Column(type: Types::FLOAT, nullable: true)]
        private ?float $longitude = null,
        #[ORM\Column(type: Types::TEXT, nullable: true)]
        private ?string $metaDescription = null,
    ) {
        $this->id = new Ulid();
    }

    public function setSlug(string $slug): void { $this->slug = $slug; }
    public function setName(string $name): void { $this->name = $name; }
    public function setPostalCode(string $postalCode): void { $this->postalCode = $postalCode; }
    public function setDescription(string $description): void { $this->description = $description; }
    public function setLatitude(?float $latitude): void { $this->latitude = $latitude; }
    public function setLongitude(?float $longitude): void { $this->longitude = $longitude; }
    public function setMetaDescription(?string $metaDescription): void { $this->metaDescription = $metaDescription; }

    public function update(string $slug, string $name, string $postalCode, string $description, ?float $latitude, ?float $longitude, ?string $metaDescription): void
    {
        $this->slug = $slug;
        $this->name = $name;
        $this->postalCode = $postalCode;
        $this->description = $description;
        $this->latitude = $latitude;
        $this->longitude = $longitude;
        $this->metaDescription = $metaDescription;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function slug(): string
    {
        return $this->slug;
    }

    public function name(): string
    {
        return $this->name;
    }

    public function postalCode(): string
    {
        return $this->postalCode;
    }

    public function description(): string
    {
        return $this->description;
    }

    public function latitude(): ?float
    {
        return $this->latitude;
    }

    public function longitude(): ?float
    {
        return $this->longitude;
    }

    public function metaDescription(): ?string
    {
        return $this->metaDescription;
    }
}
