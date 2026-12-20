<?php

declare(strict_types=1);

namespace App\Order\Entity;

use App\Order\Enum\OrderItemSource;
use App\Order\Repository\OrderItemRepository;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

/**
 * Snapshot of an ordered line (PRD §15.15).
 */
#[ORM\Entity(repositoryClass: OrderItemRepository::class)]
#[ORM\Table(name: 'order_item')]
#[ORM\Index(name: 'order_item_order_idx', columns: ['order_id'])]
class OrderItem
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: Order::class, inversedBy: 'items')]
    #[ORM\JoinColumn(name: 'order_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private Order $order;

    #[ORM\Column(type: 'ulid')]
    private Ulid $diagnosticId;

    #[ORM\Column(type: Types::STRING, enumType: OrderItemSource::class, length: 16)]
    private OrderItemSource $sourceType;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $packageId;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $reference;

    #[ORM\Column(type: Types::STRING, length: 180)]
    private string $label;

    #[ORM\Column(type: Types::INTEGER)]
    private int $quantity;

    #[ORM\Column(type: Types::STRING, length: 3)]
    private string $currency;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $unitPrice;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $discount;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $vatAmount;

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $total;

    /** @var array<string, mixed>|null */
    #[ORM\Column(type: Types::JSON, nullable: true)]
    private ?array $conditions;

    /**
     * @param array<string, mixed>|null $conditions
     */
    public function __construct(
        Order $order,
        Ulid $diagnosticId,
        OrderItemSource $sourceType,
        string $reference,
        string $label,
        int $quantity,
        Money $unitPrice,
        Money $discount,
        Money $vatAmount,
        Money $total,
        ?Ulid $packageId = null,
        ?array $conditions = null,
    ) {
        if ($quantity < 1) {
            throw new \InvalidArgumentException('OrderItem quantity must be at least 1.');
        }
        if ('' === trim($label)) {
            throw new \InvalidArgumentException('OrderItem label must not be empty.');
        }
        if (OrderItemSource::PACKAGE === $sourceType && null === $packageId) {
            throw new \InvalidArgumentException('OrderItem sourced from PACKAGE requires a packageId.');
        }
        if (OrderItemSource::UNIT === $sourceType && null !== $packageId) {
            throw new \InvalidArgumentException('OrderItem sourced from UNIT must not carry a packageId.');
        }
        $currency = $unitPrice->currency;
        foreach ([$discount, $vatAmount, $total] as $amount) {
            if (!$amount->currency->equals($currency)) {
                throw new \DomainException('OrderItem currencies must match.');
            }
        }

        $this->id = new Ulid();
        $this->order = $order;
        $this->diagnosticId = $diagnosticId;
        $this->sourceType = $sourceType;
        $this->packageId = $packageId;
        $this->reference = $reference;
        $this->label = $label;
        $this->quantity = $quantity;
        $this->currency = $currency->code;
        $this->unitPrice = $unitPrice->amount;
        $this->discount = $discount->amount;
        $this->vatAmount = $vatAmount->amount;
        $this->total = $total->amount;
        $this->conditions = $conditions;

        $order->addItem($this);
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function order(): Order
    {
        return $this->order;
    }

    public function diagnosticId(): Ulid
    {
        return $this->diagnosticId;
    }

    public function sourceType(): OrderItemSource
    {
        return $this->sourceType;
    }

    public function packageId(): ?Ulid
    {
        return $this->packageId;
    }

    public function reference(): string
    {
        return $this->reference;
    }

    public function label(): string
    {
        return $this->label;
    }

    public function quantity(): int
    {
        return $this->quantity;
    }

    public function unitPrice(): Money
    {
        return new Money($this->unitPrice, new Currency($this->currency));
    }

    public function discount(): Money
    {
        return new Money($this->discount, new Currency($this->currency));
    }

    public function vatAmount(): Money
    {
        return new Money($this->vatAmount, new Currency($this->currency));
    }

    public function total(): Money
    {
        return new Money($this->total, new Currency($this->currency));
    }

    /** @return array<string, mixed>|null */
    public function conditions(): ?array
    {
        return $this->conditions;
    }
}
