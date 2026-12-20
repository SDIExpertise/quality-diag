<?php

declare(strict_types=1);

namespace App\Pricing\Entity;

use App\Pricing\Repository\PromoCodeRepository;
use App\Shared\Money\Money;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: PromoCodeRepository::class)]
#[ORM\Table(name: 'promo_code')]
#[ORM\UniqueConstraint(name: 'promo_code_uniq', columns: ['code'])]
class PromoCode
{
    public const string TYPE_PERCENT = 'percent';
    public const string TYPE_FIXED = 'fixed';

    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 48)]
    private string $code;

    #[ORM\Column(type: Types::STRING, length: 160)]
    private string $label;

    #[ORM\Column(type: Types::STRING, length: 16)]
    private string $discountType;

    #[ORM\Column(type: Types::STRING, length: 16)]
    private string $discountValue;

    #[ORM\Column(type: Types::STRING, length: 16, nullable: true)]
    private ?string $minOrderTtc = null;

    #[ORM\Column(type: Types::INTEGER, nullable: true)]
    private ?int $maxUses = null;

    #[ORM\Column(type: Types::INTEGER)]
    private int $usedCount = 0;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $validFrom = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $validUntil = null;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $active = true;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    public function __construct(
        string $code = '',
        string $label = '',
        string $discountType = self::TYPE_PERCENT,
        string $discountValue = '10',
        ?\DateTimeImmutable $createdAt = null,
    ) {
        $this->id = new Ulid();
        $this->code = strtoupper(trim($code));
        $this->label = $label;
        $this->discountType = $discountType;
        $this->discountValue = $discountValue;
        $this->createdAt = $createdAt ?? new \DateTimeImmutable();
    }

    public function id(): Ulid { return $this->id; }
    public function code(): string { return $this->code; }
    public function setCode(string $code): void { $this->code = strtoupper(trim($code)); }
    public function label(): string { return $this->label; }
    public function setLabel(string $label): void { $this->label = $label; }
    public function discountType(): string { return $this->discountType; }
    public function setDiscountType(string $type): void { $this->discountType = $type; }
    public function discountValue(): string { return $this->discountValue; }
    public function setDiscountValue(string $value): void { $this->discountValue = $value; }
    public function minOrderTtc(): ?string { return $this->minOrderTtc; }
    public function setMinOrderTtc(?string $min): void { $this->minOrderTtc = $min; }
    public function maxUses(): ?int { return $this->maxUses; }
    public function setMaxUses(?int $max): void { $this->maxUses = $max; }
    public function usedCount(): int { return $this->usedCount; }
    public function incrementUsedCount(): void { ++$this->usedCount; }
    public function validFrom(): ?\DateTimeImmutable { return $this->validFrom; }
    public function setValidFrom(?\DateTimeImmutable $from): void { $this->validFrom = $from; }
    public function validUntil(): ?\DateTimeImmutable { return $this->validUntil; }
    public function setValidUntil(?\DateTimeImmutable $until): void { $this->validUntil = $until; }
    public function isActive(): bool { return $this->active; }
    public function setActive(bool $active): void { $this->active = $active; }
    public function createdAt(): \DateTimeImmutable { return $this->createdAt; }

    public function isUsableAt(\DateTimeImmutable $at, Money $subtotal): bool
    {
        if (!$this->active) {
            return false;
        }
        if (null !== $this->validFrom && $at < $this->validFrom) {
            return false;
        }
        if (null !== $this->validUntil && $at > $this->validUntil) {
            return false;
        }
        if (null !== $this->maxUses && $this->usedCount >= $this->maxUses) {
            return false;
        }
        if (null !== $this->minOrderTtc && '' !== $this->minOrderTtc && bccomp($subtotal->amount, $this->minOrderTtc, 2) < 0) {
            return false;
        }

        return true;
    }

    public function computeDiscount(Money $subtotal): Money
    {
        $zero = Money::of('0', $subtotal->currency);
        if (bccomp($subtotal->amount, '0', 2) <= 0) {
            return $zero;
        }

        if (self::TYPE_PERCENT === $this->discountType) {
            $rate = bcdiv($this->discountValue, '100', 4);
            $discount = $subtotal->multiply($rate);
        } else {
            $discount = Money::of($this->discountValue, $subtotal->currency);
        }

        return bccomp($discount->amount, $subtotal->amount, 2) > 0 ? $subtotal : $discount;
    }
}
