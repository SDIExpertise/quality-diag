<?php

declare(strict_types=1);

namespace App\Zone\Entity;

use App\Zone\Enum\ZoneStatus;
use App\Zone\Repository\ZoneCommuneRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: ZoneCommuneRepository::class)]
#[ORM\Table(name: 'zone_commune')]
#[ORM\UniqueConstraint(name: 'zone_commune_uniq', columns: ['code_postal', 'commune'])]
#[ORM\Index(columns: ['code_postal'], name: 'idx_zone_commune_cp')]
#[ORM\Index(columns: ['zone_status'], name: 'idx_zone_commune_status')]
#[ORM\HasLifecycleCallbacks]
class ZoneCommune
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    public function __construct(
        #[ORM\Column(type: Types::STRING, length: 10)]
        public string $codePostal = '',

        #[ORM\Column(type: Types::STRING, length: 150)]
        public string $commune = '',

        #[ORM\Column(type: Types::STRING, length: 10)]
        public string $departement = '',

        #[ORM\Column(type: Types::STRING, length: 15, nullable: true)]
        public ?string $codeInsee = null,

        #[ORM\Column(type: Types::FLOAT, nullable: true)]
        public ?float $latitude = null,

        #[ORM\Column(type: Types::FLOAT, nullable: true)]
        public ?float $longitude = null,

        // Distances en km
        #[ORM\Column(type: Types::FLOAT, nullable: true)]
        public ?float $bureauSerrisKm = null,

        #[ORM\Column(type: Types::FLOAT, nullable: true)]
        public ?float $andreKm = null,

        #[ORM\Column(type: Types::FLOAT, nullable: true)]
        public ?float $lucasKm = null,

        #[ORM\Column(type: Types::FLOAT, nullable: true)]
        public ?float $sebastienKm = null,

        // Durées en minutes
        #[ORM\Column(type: Types::INTEGER, nullable: true)]
        public ?int $bureauSerrisMin = null,

        #[ORM\Column(type: Types::INTEGER, nullable: true)]
        public ?int $andreMin = null,

        #[ORM\Column(type: Types::INTEGER, nullable: true)]
        public ?int $lucasMin = null,

        #[ORM\Column(type: Types::INTEGER, nullable: true)]
        public ?int $sebastienMin = null,

        // Statut calculé par ZoneCommuneService::recalculateAllStatuses()
        #[ORM\Column(type: Types::STRING, length: 20, enumType: ZoneStatus::class)]
        public ZoneStatus $zoneStatus = ZoneStatus::EnZone,

        // Override manuel : 'bureau_serris' | 'andre' | 'lucas' | 'sebastien' | null
        #[ORM\Column(type: Types::STRING, length: 50, nullable: true)]
        public ?string $forcedTechnicien = null,

        #[ORM\Column(type: Types::BOOLEAN)]
        public bool $allowOnlineBooking = true,

        #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
        public \DateTimeImmutable $updatedAt = new \DateTimeImmutable(),
    ) {
        $this->id = new Ulid();
    }

    public function getId(): Ulid
    {
        return $this->id;
    }

    #[ORM\PreUpdate]
    public function onPreUpdate(): void
    {
        $this->updatedAt = new \DateTimeImmutable();
    }

    /** Retourne la distance minimale parmi les 3 techniciens (sans Bureau Serris). */
    public function minTechnicienKm(): ?float
    {
        $values = array_filter([$this->andreKm, $this->lucasKm, $this->sebastienKm], static fn (?float $v) => $v !== null);

        return $values !== [] ? min($values) : null;
    }

    /** Retourne le temps minimum parmi les 3 techniciens (sans Bureau Serris). */
    public function minTechnicienMin(): ?int
    {
        $values = array_filter([$this->andreMin, $this->lucasMin, $this->sebastienMin], static fn (?int $v) => $v !== null);

        return $values !== [] ? min($values) : null;
    }
}
