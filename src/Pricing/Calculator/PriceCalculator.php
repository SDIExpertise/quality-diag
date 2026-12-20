<?php

declare(strict_types=1);

namespace App\Pricing\Calculator;

use App\Diagnostic\Entity\Diagnostic;
use App\Pricing\Entity\PricingRule;
use App\Pricing\Enum\CalculationType;
use App\Pricing\Enum\PriceStatus;
use App\Pricing\Repository\PricingRuleRepository;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;

final class PriceCalculator
{
    public function __construct(
        private readonly PricingRuleRepository $rules,
        private readonly VatCalculator $vat,
        private readonly DiscountCalculator $discount,
    ) {
    }

    public function calculate(Diagnostic $diagnostic, PricingContext $context): PriceQuote
    {
        $rule = $this->rules->findApplicable($diagnostic->id(), $context->at);

        if (null === $rule) {
            return $this->pendingReview('no-applicable-rule');
        }

        return $this->calculateWithRule($rule, $context);
    }

    public function calculateWithRule(PricingRule $rule, PricingContext $context): PriceQuote
    {
        $currency = Currency::eur();
        $zero = Money::of('0', $currency);

        [$subtotal, $status, $breakdown] = match ($rule->calculationType()) {
            CalculationType::FLAT => $this->flat($rule, $currency),
            CalculationType::PER_SURFACE_BRACKET => $this->perSurfaceBracket($rule, $context, $currency),
            CalculationType::PER_LOT => $this->perLot($rule, $context, $currency),
        };

        $discount = $this->discount->onlinePayment($subtotal, $context->paidOnline);
        if ($context->paidOnline) {
            $breakdown[] = sprintf('online_discount=-%s', $discount->amount);
        }

        $taxable = $subtotal->sub($discount);
        $vat = $this->vat->compute($taxable);
        $total = $taxable->add($vat);

        $breakdown[] = sprintf('ht=%s', $taxable->amount);
        $breakdown[] = sprintf('vat=%s', $vat->amount);
        $breakdown[] = sprintf('ttc=%s', $total->amount);

        return new PriceQuote(
            subtotalHt: $subtotal,
            discountHt: $discount,
            vat: $vat,
            totalTtc: $total,
            status: $status,
            ruleVersion: $rule->version(),
            breakdown: $breakdown,
        );
    }

    /**
     * @return array{0: Money, 1: PriceStatus, 2: list<string>}
     */
    private function flat(PricingRule $rule, Currency $currency): array
    {
        $amount = $this->requireString($rule->parameters(), 'amount');
        return [Money::of($amount, $currency), PriceStatus::FINAL, [sprintf('flat=%s', $amount)]];
    }

    /**
     * @return array{0: Money, 1: PriceStatus, 2: list<string>}
     */
    private function perSurfaceBracket(PricingRule $rule, PricingContext $context, Currency $currency): array
    {
        $brackets = $this->requireList($rule->parameters(), 'brackets');
        if ([] === $brackets) {
            throw new \DomainException('PER_SURFACE_BRACKET requires at least one bracket.');
        }

        if (null === $context->surface) {
            $first = $brackets[0];
            $amount = $this->requireString($first, 'amount');
            return [
                Money::of($amount, $currency),
                PriceStatus::ESTIMATED,
                [sprintf('bracket[starting]=%s', $amount)],
            ];
        }

        foreach ($brackets as $index => $bracket) {
            $amount = $this->requireString($bracket, 'amount');
            $max = $bracket['max'] ?? null;
            if (null === $max || $context->surface <= (int) $max) {
                return [
                    Money::of($amount, $currency),
                    PriceStatus::FINAL,
                    [sprintf('bracket[%d]=%s surface=%d', $index, $amount, $context->surface)],
                ];
            }
        }

        $last = $brackets[array_key_last($brackets)];
        $amount = $this->requireString($last, 'amount');
        return [
            Money::of($amount, $currency),
            PriceStatus::FINAL,
            [sprintf('bracket[last]=%s surface=%d', $amount, $context->surface)],
        ];
    }

    /**
     * @return array{0: Money, 1: PriceStatus, 2: list<string>}
     */
    private function perLot(PricingRule $rule, PricingContext $context, Currency $currency): array
    {
        $base = $this->requireString($rule->parameters(), 'base');
        $perLot = $this->requireString($rule->parameters(), 'perLot');

        $lots = $context->lots ?? 1;
        $status = null === $context->lots ? PriceStatus::ESTIMATED : PriceStatus::FINAL;

        $amount = Money::of($base, $currency)->add(Money::of($perLot, $currency)->multiply((string) $lots));
        return [
            $amount,
            $status,
            [sprintf('base=%s perLot=%s lots=%d', $base, $perLot, $lots)],
        ];
    }

    private function pendingReview(string $reason): PriceQuote
    {
        $zero = Money::of('0');
        return new PriceQuote(
            subtotalHt: $zero,
            discountHt: $zero,
            vat: $zero,
            totalTtc: $zero,
            status: PriceStatus::PENDING_REVIEW,
            ruleVersion: '',
            breakdown: [sprintf('pending_review=%s', $reason)],
        );
    }

    /**
     * @param array<string, mixed> $params
     */
    private function requireString(array $params, string $key): string
    {
        if (!isset($params[$key]) || !is_string($params[$key])) {
            throw new \DomainException(sprintf('PricingRule parameter "%s" must be a string.', $key));
        }
        return $params[$key];
    }

    /**
     * @param array<string, mixed> $params
     * @return list<array<string, mixed>>
     */
    private function requireList(array $params, string $key): array
    {
        if (!isset($params[$key]) || !is_array($params[$key])) {
            throw new \DomainException(sprintf('PricingRule parameter "%s" must be an array.', $key));
        }
        /** @var list<array<string, mixed>> $list */
        $list = array_values($params[$key]);
        return $list;
    }
}
