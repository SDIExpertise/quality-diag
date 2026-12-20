<?php

declare(strict_types=1);

namespace App\Cart\Entity;

use App\Cart\Enum\CartItemSource;
use App\Cart\Repository\CartItemRepository;
use App\Shared\Money\Money;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: CartItemRepository::class)]
#[ORM\Table(name: 'cart_item')]
#[ORM\Index(name: 'cart_item_cart_idx', columns: ['cart_id'])]
#[ORM\Index(name: 'cart_item_diagnostic_idx', columns: ['cart_id', 'diagnostic_id'])]
class CartItem
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: Cart::class, inversedBy: 'items')]
    #[ORM\JoinColumn(name: 'cart_id', referencedColumnName: 'id', nullable: false, onDelete: 'CASCADE')]
    private Cart $cart;

    #[ORM\Column(type: 'ulid')]
    private Ulid $diagnosticId;

    #[ORM\Column(type: Types::STRING, enumType: CartItemSource::class, length: 16)]
    private CartItemSource $sourceType;

    #[ORM\Column(type: 'ulid', nullable: true)]
    private ?Ulid $packageId;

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
    private string $total;

    public function __construct(
        Cart $cart,
        Ulid $diagnosticId,
        CartItemSource $sourceType,
        string $label,
        int $quantity,
        Money $unitPrice,
        Money $discount,
        Money $total,
        ?Ulid $packageId = null,
    ) {
        if ($quantity < 1) {
            throw new \InvalidArgumentException('CartItem quantity must be at least 1.');
        }
        if ('' === trim($label)) {
            throw new \InvalidArgumentException('CartItem label must not be empty.');
        }
        if (CartItemSource::PACKAGE === $sourceType && null === $packageId) {
            throw new \InvalidArgumentException('CartItem sourced from PACKAGE requires a packageId.');
        }
        if (CartItemSource::UNIT === $sourceType && null !== $packageId) {
            throw new \InvalidArgumentException('CartItem sourced from UNIT must not carry a packageId.');
        }
        if (!$unitPrice->currency->equals($discount->currency) || !$unitPrice->currency->equals($total->currency)) {
            throw new \DomainException('CartItem currencies must match.');
        }

        $this->id = new Ulid();
        $this->cart = $cart;
        $this->diagnosticId = $diagnosticId;
        $this->sourceType = $sourceType;
        $this->packageId = $packageId;
        $this->label = $label;
        $this->quantity = $quantity;
        $this->currency = $unitPrice->currency->code;
        $this->unitPrice = $unitPrice->amount;
        $this->discount = $discount->amount;
        $this->total = $total->amount;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function cart(): Cart
    {
        return $this->cart;
    }

    public function diagnosticId(): Ulid
    {
        return $this->diagnosticId;
    }

    public function sourceType(): CartItemSource
    {
        return $this->sourceType;
    }

    public function packageId(): ?Ulid
    {
        return $this->packageId;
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
        return new Money($this->unitPrice, new \App\Shared\Money\Currency($this->currency));
    }

    public function discount(): Money
    {
        return new Money($this->discount, new \App\Shared\Money\Currency($this->currency));
    }

    public function total(): Money
    {
        return new Money($this->total, new \App\Shared\Money\Currency($this->currency));
    }

    public function updatePricing(Money $unitPrice, Money $discount, Money $total, int $quantity): void
    {
        if ($quantity < 1) {
            throw new \InvalidArgumentException('CartItem quantity must be at least 1.');
        }
        if (!$unitPrice->currency->equals($discount->currency) || !$unitPrice->currency->equals($total->currency)) {
            throw new \DomainException('CartItem currencies must match.');
        }
        if ($unitPrice->currency->code !== $this->currency) {
            throw new \DomainException(sprintf(
                'CartItem currency mismatch: expected %s, got %s.',
                $this->currency,
                $unitPrice->currency->code,
            ));
        }
        $this->unitPrice = $unitPrice->amount;
        $this->discount = $discount->amount;
        $this->total = $total->amount;
        $this->quantity = $quantity;
    }
}
