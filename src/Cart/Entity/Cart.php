<?php

declare(strict_types=1);

namespace App\Cart\Entity;

use App\Cart\Repository\CartRepository;
use App\Checkout\Entity\CheckoutSession;
use App\Pricing\Enum\PriceStatus;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: CartRepository::class)]
#[ORM\Table(name: 'cart')]
#[ORM\Index(name: 'cart_checkout_session_idx', columns: ['checkout_session_id'])]
class Cart
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: CheckoutSession::class)]
    #[ORM\JoinColumn(name: 'checkout_session_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?CheckoutSession $checkoutSession;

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

    #[ORM\Column(type: Types::STRING, enumType: PriceStatus::class, length: 32)]
    private PriceStatus $pricingStatus;

    /** @var Collection<int, CartItem> */
    #[ORM\OneToMany(mappedBy: 'cart', targetEntity: CartItem::class, cascade: ['persist', 'remove'], orphanRemoval: true)]
    private Collection $items;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    public function __construct(
        \DateTimeImmutable $createdAt,
        ?CheckoutSession $checkoutSession = null,
        ?Currency $currency = null,
    ) {
        $this->id = new Ulid();
        $this->checkoutSession = $checkoutSession;
        $this->currency = ($currency ?? Currency::eur())->code;
        $this->subtotal = '0.00';
        $this->discount = '0.00';
        $this->tax = '0.00';
        $this->total = '0.00';
        $this->pricingStatus = PriceStatus::FINAL;
        $this->items = new ArrayCollection();
        $this->createdAt = $createdAt;
        $this->updatedAt = $createdAt;
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function checkoutSession(): ?CheckoutSession
    {
        return $this->checkoutSession;
    }

    public function checkoutSessionId(): ?Ulid
    {
        return $this->checkoutSession?->id();
    }

    public function attachCheckoutSession(CheckoutSession $session): void
    {
        $this->checkoutSession = $session;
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

    public function pricingStatus(): PriceStatus
    {
        return $this->pricingStatus;
    }

    /** @return Collection<int, CartItem> */
    public function items(): Collection
    {
        return $this->items;
    }

    public function addItem(CartItem $item): void
    {
        if ($this->items->contains($item)) {
            return;
        }
        $this->items->add($item);
    }

    public function removeItem(CartItem $item): void
    {
        $this->items->removeElement($item);
    }

    public function clear(): void
    {
        $this->items->clear();
    }

    public function updateTotals(
        Money $subtotal,
        Money $discount,
        Money $tax,
        Money $total,
        PriceStatus $status,
        \DateTimeImmutable $at,
    ): void {
        $currency = $this->currency();
        foreach ([$subtotal, $discount, $tax, $total] as $amount) {
            if (!$amount->currency->equals($currency)) {
                throw new \DomainException(sprintf(
                    'Cart currency mismatch: expected %s, got %s.',
                    $currency->code,
                    $amount->currency->code,
                ));
            }
        }
        $this->subtotal = $subtotal->amount;
        $this->discount = $discount->amount;
        $this->tax = $tax->amount;
        $this->total = $total->amount;
        $this->pricingStatus = $status;
        $this->updatedAt = $at;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function updatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }
}
