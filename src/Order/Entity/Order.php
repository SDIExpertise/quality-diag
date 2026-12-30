<?php

declare(strict_types=1);

namespace App\Order\Entity;

use App\Customer\Entity\Customer;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Repository\OrderRepository;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

/**
 * Order aggregate (PRD §15.14).
 */
#[ORM\Entity(repositoryClass: OrderRepository::class)]
#[ORM\Table(name: '"order"')]
#[ORM\UniqueConstraint(name: 'order_reference_uniq', columns: ['reference'])]
#[ORM\Index(name: 'order_customer_idx', columns: ['customer_id'])]
#[ORM\Index(name: 'order_project_idx', columns: ['project_id'])]
#[ORM\Index(name: 'order_property_idx', columns: ['property_id'])]
#[ORM\Index(name: 'order_appointment_idx', columns: ['appointment_id'])]
#[ORM\Index(name: 'order_status_idx', columns: ['status'])]
#[ORM\Index(name: 'order_payment_status_idx', columns: ['payment_status'])]
#[ORM\UniqueConstraint(name: 'order_ademe_token_uniq', columns: ['ademe_token'])]
class Order
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $reference;

    #[ORM\ManyToOne(targetEntity: Customer::class)]
    #[ORM\JoinColumn(name: 'customer_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?Customer $customer;

    #[ORM\Column(type: 'ulid')]
    private Ulid $projectId;

    #[ORM\Column(type: 'ulid')]
    private Ulid $propertyId;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $appointmentId;

    #[ORM\Column(type: Types::STRING, length: 3)]
    private string $currency;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $subtotal;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $discount;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $tax;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $total;

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    private array $pricingSnapshot;

    #[ORM\Column(type: Types::STRING, enumType: OrderStatus::class, length: 32)]
    private OrderStatus $status;

    #[ORM\Column(type: Types::STRING, enumType: OrderPaymentStatus::class, length: 32)]
    private OrderPaymentStatus $paymentStatus;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $confirmedAt;

    /** @var Collection<int, OrderItem> */
    #[ORM\OneToMany(mappedBy: 'order', targetEntity: OrderItem::class, cascade: ['persist', 'remove'], orphanRemoval: true)]
    private Collection $items;

    #[ORM\Column(type: Types::BOOLEAN, nullable: true)]
    private ?bool $ademeConsent = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $ademeConsentAt = null;

    #[ORM\Column(type: Types::STRING, length: 64, nullable: true)]
    private ?string $ademeConsentIp = null;

    #[ORM\Column(type: Types::STRING, length: 24, nullable: true)]
    private ?string $ademeConsentChannel = null;

    #[ORM\Column(type: Types::STRING, length: 64, nullable: true)]
    private ?string $ademeToken = null;

    /** @var list<array{date: string, start: string, end: string}>|null */
    #[ORM\Column(name: 'requested_slots', type: Types::JSON, nullable: true)]
    private ?array $requestedSlots = null;

    #[ORM\Column(name: 'slot_confirmed', type: Types::BOOLEAN, options: ['default' => false])]
    private bool $slotConfirmed = false;

    #[ORM\Column(name: 'assainissement_start_at', type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $assainissementStartAt = null;

    #[ORM\Column(name: 'assainissement_end_at', type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $assainissementEndAt = null;

    #[ORM\Column(name: 'customer_note', type: Types::TEXT, nullable: true)]
    private ?string $customerNote = null;

    #[ORM\Column(type: Types::BOOLEAN, options: ['default' => false])]
    private bool $cgvAccepted = false;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $cgvAcceptedAt = null;

    #[ORM\Column(type: Types::STRING, length: 64, nullable: true)]
    private ?string $cgvAcceptedIp = null;

    #[ORM\Column(type: Types::STRING, length: 32, nullable: true)]
    private ?string $cgvVersion = null;

    /**
     * @param array<string, mixed> $pricingSnapshot
     */
    public function __construct(
        string $reference,
        Ulid $projectId,
        Ulid $propertyId,
        Money $subtotal,
        Money $discount,
        Money $tax,
        Money $total,
        array $pricingSnapshot,
        OrderStatus $status,
        OrderPaymentStatus $paymentStatus,
        \DateTimeImmutable $createdAt,
        ?Customer $customer = null,
        ?Ulid $appointmentId = null,
        ?\DateTimeImmutable $confirmedAt = null,
    ) {
        if ('' === trim($reference)) {
            throw new \InvalidArgumentException('Order reference must not be empty.');
        }
        $currency = $subtotal->currency;
        foreach ([$discount, $tax, $total] as $amount) {
            if (!$amount->currency->equals($currency)) {
                throw new \DomainException('Order totals must share the same currency.');
            }
        }

        $this->id = new Ulid();
        $this->reference = $reference;
        $this->projectId = $projectId;
        $this->propertyId = $propertyId;
        $this->customer = $customer;
        $this->appointmentId = $appointmentId;
        $this->currency = $currency->code;
        $this->subtotal = $subtotal->amount;
        $this->discount = $discount->amount;
        $this->tax = $tax->amount;
        $this->total = $total->amount;
        $this->pricingSnapshot = $pricingSnapshot;
        $this->status = $status;
        $this->paymentStatus = $paymentStatus;
        $this->createdAt = $createdAt;
        $this->confirmedAt = $confirmedAt;
        $this->items = new ArrayCollection();
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function reference(): string
    {
        return $this->reference;
    }

    public function customer(): ?Customer
    {
        return $this->customer;
    }

    public function projectId(): Ulid
    {
        return $this->projectId;
    }

    public function propertyId(): Ulid
    {
        return $this->propertyId;
    }

    public function appointmentId(): ?Ulid
    {
        return $this->appointmentId;
    }

    public function attachAppointment(Ulid $appointmentId): void
    {
        $this->appointmentId = $appointmentId;
    }

    public function currency(): Currency
    {
        return new Currency($this->currency);
    }

    public function subtotal(): Money
    {
        return new Money($this->subtotal, $this->currency());
    }

    public function discount(): Money
    {
        return new Money($this->discount, $this->currency());
    }

    public function tax(): Money
    {
        return new Money($this->tax, $this->currency());
    }

    public function total(): Money
    {
        return new Money($this->total, $this->currency());
    }

    /** @return array<string, mixed> */
    public function pricingSnapshot(): array
    {
        return $this->pricingSnapshot;
    }

    public function status(): OrderStatus
    {
        return $this->status;
    }

    public function paymentStatus(): OrderPaymentStatus
    {
        return $this->paymentStatus;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function confirmedAt(): ?\DateTimeImmutable
    {
        return $this->confirmedAt;
    }

    public function markPaymentStatus(OrderPaymentStatus $status): void
    {
        $this->paymentStatus = $status;
    }

    public function markConfirmedAt(\DateTimeImmutable $at): void
    {
        $this->confirmedAt = $at;
    }

    /** Symfony Workflow bridge: returns the current place name. */
    public function getMarking(): string
    {
        return $this->status->value;
    }

    /** Symfony Workflow bridge: accepts the place name emitted by the state machine. */
    public function setMarking(string $place): void
    {
        $this->status = OrderStatus::from($place);
    }

    /** @return Collection<int, OrderItem> */
    public function items(): Collection
    {
        return $this->items;
    }

    public function addItem(OrderItem $item): void
    {
        if ($this->items->contains($item)) {
            return;
        }
        $this->items->add($item);
    }

    public function requiresAdemeConsent(): bool
    {
        foreach ($this->items as $item) {
            $label = strtoupper($item->label());
            if (str_contains($label, 'DPE') || str_contains($label, 'PERFORMANCE ÉNERGÉTIQUE') || str_contains($label, 'AUDIT')) {
                return true;
            }
        }

        return false;
    }

    public function hasAdemeConsentAnswer(): bool
    {
        return null !== $this->ademeConsent;
    }

    public function ademeConsent(): ?bool { return $this->ademeConsent; }
    public function ademeConsentAt(): ?\DateTimeImmutable { return $this->ademeConsentAt; }
    public function ademeConsentIp(): ?string { return $this->ademeConsentIp; }
    public function ademeConsentChannel(): ?string { return $this->ademeConsentChannel; }
    public function ademeToken(): ?string { return $this->ademeToken; }

    /** @return list<array{date: string, start: string, end: string}> */
    public function requestedSlots(): array
    {
        return $this->requestedSlots ?? [];
    }

    /** @param list<array{date: string, start: string, end: string}> $slots */
    public function setRequestedSlots(array $slots): void
    {
        $this->requestedSlots = [] === $slots ? null : array_values($slots);
    }

    public function isSlotConfirmed(): bool
    {
        return $this->slotConfirmed;
    }

    public function markSlotConfirmed(bool $confirmed = true): void
    {
        $this->slotConfirmed = $confirmed;
    }

    public function assainissementStartAt(): ?\DateTimeImmutable
    {
        return $this->assainissementStartAt;
    }

    public function assainissementEndAt(): ?\DateTimeImmutable
    {
        return $this->assainissementEndAt;
    }

    public function setAssainissementSlot(?\DateTimeImmutable $start, ?\DateTimeImmutable $end): void
    {
        $this->assainissementStartAt = $start;
        $this->assainissementEndAt = $end;
    }

    public function customerNote(): ?string
    {
        return $this->customerNote;
    }

    public function setCustomerNote(?string $note): void
    {
        $this->customerNote = null !== $note && '' !== trim($note) ? trim($note) : null;
    }

    public function ensureAdemeToken(): string
    {
        if (null === $this->ademeToken || '' === $this->ademeToken) {
            $this->ademeToken = bin2hex(random_bytes(25));
        }

        return $this->ademeToken;
    }

    public function recordAdemeConsent(bool $answer, \DateTimeImmutable $at, ?string $ip, string $channel): void
    {
        $this->ademeConsent = $answer;
        $this->ademeConsentAt = $at;
        $this->ademeConsentIp = $ip;
        $this->ademeConsentChannel = $channel;
        $this->ensureAdemeToken();
    }

    public function isPaid(): bool
    {
        return OrderPaymentStatus::PAID === $this->paymentStatus;
    }

    public function paymentModeLabel(): string
    {
        $mode = $this->pricingSnapshot['paymentMode'] ?? null;
        if ('online' === $mode) {
            return 'Carte bancaire';
        }
        if ('on_site' === $mode) {
            return 'Sur place';
        }

        return (OrderStatus::PENDING_PAYMENT === $this->status || OrderPaymentStatus::PAID === $this->paymentStatus)
            ? 'Carte bancaire'
            : 'Sur place';
    }

    public function cgvAccepted(): bool { return $this->cgvAccepted; }
    public function cgvAcceptedAt(): ?\DateTimeImmutable { return $this->cgvAcceptedAt; }
    public function cgvAcceptedIp(): ?string { return $this->cgvAcceptedIp; }
    public function cgvVersion(): ?string { return $this->cgvVersion; }

    public function recordCgvAcceptance(string $ip, string $version, \DateTimeImmutable $at): void
    {
        $this->cgvAccepted = true;
        $this->cgvAcceptedAt = $at;
        $this->cgvAcceptedIp = $ip ?: null;
        $this->cgvVersion = $version;
    }

    public function setStatus(OrderStatus $status): void
    {
        $this->status = $status;
    }

    public function setPaymentStatus(OrderPaymentStatus $paymentStatus): void
    {
        $this->paymentStatus = $paymentStatus;
    }
}
