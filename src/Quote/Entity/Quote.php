<?php

declare(strict_types=1);

namespace App\Quote\Entity;

use App\Quote\Enum\QuoteDeliveryChannel;
use App\Quote\Enum\QuoteStatus;
use App\Quote\Repository\QuoteRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: QuoteRepository::class)]
#[ORM\Table(name: 'quote')]
#[ORM\UniqueConstraint(name: 'quote_reference_uniq', columns: ['reference'])]
#[ORM\Index(name: 'quote_status_idx', columns: ['status'])]
#[ORM\Index(name: 'quote_created_at_idx', columns: ['created_at'])]
#[ORM\Index(name: 'quote_email_idx', columns: ['email'])]
class Quote
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $reference;

    #[ORM\Column(type: Types::STRING, length: 100)]
    private string $firstName;

    #[ORM\Column(type: Types::STRING, length: 100)]
    private string $lastName;

    #[ORM\Column(type: Types::STRING, length: 180)]
    private string $email;

    #[ORM\Column(type: Types::STRING, length: 32, nullable: true)]
    private ?string $phone;

    #[ORM\Column(type: Types::STRING, length: 255)]
    private string $postalAddress;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $consentGiven;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $projectType;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $propertyType;

    #[ORM\Column(type: Types::INTEGER, nullable: true)]
    private ?int $surface;

    #[ORM\Column(type: Types::INTEGER, nullable: true)]
    private ?int $constructionYear;

    #[ORM\Column(type: Types::STRING, length: 255)]
    private string $propertyAddress;

    #[ORM\Column(type: Types::STRING, length: 160, nullable: true)]
    private ?string $packageName;

    /** @var list<array{label: string, amount: ?string, kind: string}> */
    #[ORM\Column(type: Types::JSON)]
    private array $items;

    #[ORM\Column(type: Types::STRING, length: 48, nullable: true)]
    private ?string $promoCode;

    #[ORM\Column(type: Types::STRING, length: 16)]
    private string $subtotalTtc;

    #[ORM\Column(type: Types::STRING, length: 16)]
    private string $discountTtc;

    #[ORM\Column(type: Types::STRING, length: 16)]
    private string $totalTtc;

    #[ORM\Column(type: Types::STRING, enumType: QuoteDeliveryChannel::class, length: 16)]
    private QuoteDeliveryChannel $deliveryChannel;

    #[ORM\Column(type: Types::STRING, enumType: QuoteStatus::class, length: 16)]
    private QuoteStatus $status;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $notes = null;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $checkoutSessionId;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    /**
     * @param list<array{label: string, amount: ?string, kind: string}> $items
     */
    public function __construct(
        string $reference,
        string $firstName,
        string $lastName,
        string $email,
        ?string $phone,
        string $postalAddress,
        bool $consentGiven,
        string $projectType,
        string $propertyType,
        ?int $surface,
        ?int $constructionYear,
        string $propertyAddress,
        ?string $packageName,
        array $items,
        ?string $promoCode,
        string $subtotalTtc,
        string $discountTtc,
        string $totalTtc,
        QuoteDeliveryChannel $deliveryChannel,
        ?Ulid $checkoutSessionId = null,
        ?\DateTimeImmutable $createdAt = null,
    ) {
        $this->id = new Ulid();
        $this->reference = $reference;
        $this->firstName = $firstName;
        $this->lastName = $lastName;
        $this->email = $email;
        $this->phone = $phone;
        $this->postalAddress = $postalAddress;
        $this->consentGiven = $consentGiven;
        $this->projectType = $projectType;
        $this->propertyType = $propertyType;
        $this->surface = $surface;
        $this->constructionYear = $constructionYear;
        $this->propertyAddress = $propertyAddress;
        $this->packageName = $packageName;
        $this->items = $items;
        $this->promoCode = $promoCode;
        $this->subtotalTtc = $subtotalTtc;
        $this->discountTtc = $discountTtc;
        $this->totalTtc = $totalTtc;
        $this->deliveryChannel = $deliveryChannel;
        $this->status = QuoteStatus::NEW;
        $this->checkoutSessionId = $checkoutSessionId;
        $this->createdAt = $createdAt ?? new \DateTimeImmutable();
    }

    public function id(): Ulid { return $this->id; }
    public function reference(): string { return $this->reference; }
    public function firstName(): string { return $this->firstName; }
    public function lastName(): string { return $this->lastName; }
    public function fullName(): string { return trim($this->firstName.' '.$this->lastName); }
    public function email(): string { return $this->email; }
    public function phone(): ?string { return $this->phone; }
    public function postalAddress(): string { return $this->postalAddress; }
    public function isConsentGiven(): bool { return $this->consentGiven; }
    public function projectType(): string { return $this->projectType; }
    public function propertyType(): string { return $this->propertyType; }
    public function surface(): ?int { return $this->surface; }
    public function constructionYear(): ?int { return $this->constructionYear; }
    public function propertyAddress(): string { return $this->propertyAddress; }
    public function packageName(): ?string { return $this->packageName; }
    /** @return list<array{label: string, amount: ?string, kind: string}> */
    public function items(): array { return $this->items; }
    public function promoCode(): ?string { return $this->promoCode; }
    public function subtotalTtc(): string { return $this->subtotalTtc; }
    public function discountTtc(): string { return $this->discountTtc; }
    public function totalTtc(): string { return $this->totalTtc; }
    public function deliveryChannel(): QuoteDeliveryChannel { return $this->deliveryChannel; }
    public function status(): QuoteStatus { return $this->status; }
    public function setStatus(QuoteStatus $status): void { $this->status = $status; }
    public function notes(): ?string { return $this->notes; }
    public function setNotes(?string $notes): void { $this->notes = $notes; }
    public function checkoutSessionId(): ?Ulid { return $this->checkoutSessionId; }
    public function createdAt(): \DateTimeImmutable { return $this->createdAt; }
}
