<?php

declare(strict_types=1);

namespace App\Quote\Entity;

use App\Quote\Repository\PromoLeadRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

/**
 * Prospect ayant débloqué la carte à gratter « Offre de bienvenue (-10 %) ».
 * L'e-mail permet le rapprochement automatique en BO avec les Devis et Commandes.
 */
#[ORM\Entity(repositoryClass: PromoLeadRepository::class)]
#[ORM\Table(name: 'promo_lead')]
#[ORM\Index(name: 'promo_lead_email_idx', columns: ['email'])]
#[ORM\Index(name: 'promo_lead_created_idx', columns: ['created_at'])]
class PromoLead
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 180)]
    private string $email;

    #[ORM\Column(type: Types::STRING, length: 30, nullable: true)]
    private ?string $phone;

    #[ORM\Column(type: Types::STRING, length: 60)]
    private string $propertyType;

    #[ORM\Column(type: Types::STRING, length: 60)]
    private string $projectType;

    #[ORM\Column(type: Types::STRING, length: 40)]
    private string $promoCode;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $consentGiven;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    public function __construct(
        string $email,
        ?string $phone,
        string $propertyType,
        string $projectType,
        string $promoCode = 'BIENVENUE10',
        bool $consentGiven = true,
        ?\DateTimeImmutable $createdAt = null,
    ) {
        $this->id = new Ulid();
        $this->email = strtolower(trim($email));
        $this->phone = (null !== $phone && '' !== trim($phone)) ? trim($phone) : null;
        $this->propertyType = trim($propertyType) ?: 'Non précisé';
        $this->projectType = trim($projectType) ?: 'Non précisé';
        $this->promoCode = strtoupper(trim($promoCode));
        $this->consentGiven = $consentGiven;
        $this->createdAt = $createdAt ?? new \DateTimeImmutable();
    }

    public function id(): Ulid { return $this->id; }
    public function email(): string { return $this->email; }
    public function phone(): ?string { return $this->phone; }
    public function propertyType(): string { return $this->propertyType; }
    public function projectType(): string { return $this->projectType; }
    public function promoCode(): string { return $this->promoCode; }
    public function isConsentGiven(): bool { return $this->consentGiven; }
    public function createdAt(): \DateTimeImmutable { return $this->createdAt; }
}
