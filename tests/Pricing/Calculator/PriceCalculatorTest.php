<?php

declare(strict_types=1);

namespace App\Tests\Pricing\Calculator;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use App\Pricing\Calculator\DiscountCalculator;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Pricing\Calculator\VatCalculator;
use App\Pricing\Entity\PricingRule;
use App\Pricing\Enum\CalculationType;
use App\Pricing\Enum\PriceStatus;
use App\Pricing\Repository\PricingRuleRepository;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class PriceCalculatorTest extends TestCase
{
    public function testFlatRuleProducesFinalStatus(): void
    {
        $rule = $this->rule(CalculationType::FLAT, ['amount' => '99.00']);
        $calc = $this->calculator();

        $quote = $calc->calculateWithRule($rule, $this->context(['at' => '2026-02-01']));

        self::assertSame(PriceStatus::FINAL, $quote->status);
        self::assertSame('99.00', $quote->subtotalHt->amount);
        self::assertSame('0.00', $quote->discountHt->amount);
        self::assertSame('19.80', $quote->vat->amount);
        self::assertSame('118.80', $quote->totalTtc->amount);
        self::assertSame('v1', $quote->ruleVersion);
    }

    public function testOnlinePaymentAppliesFivePercentDiscountBeforeVat(): void
    {
        $rule = $this->rule(CalculationType::FLAT, ['amount' => '100.00']);
        $calc = $this->calculator();

        $quote = $calc->calculateWithRule($rule, $this->context(['at' => '2026-02-01', 'paidOnline' => true]));

        self::assertSame('100.00', $quote->subtotalHt->amount);
        self::assertSame('5.00', $quote->discountHt->amount);
        self::assertSame('19.00', $quote->vat->amount);
        self::assertSame('114.00', $quote->totalTtc->amount);
    }

    public function testSurfaceBracketMatchesSmallestFittingBracket(): void
    {
        $rule = $this->rule(CalculationType::PER_SURFACE_BRACKET, [
            'brackets' => [
                ['max' => 50, 'amount' => '99.00'],
                ['max' => 100, 'amount' => '149.00'],
                ['amount' => '199.00'],
            ],
        ]);
        $calc = $this->calculator();

        $small = $calc->calculateWithRule($rule, $this->context(['surface' => 40]));
        $mid = $calc->calculateWithRule($rule, $this->context(['surface' => 75]));
        $large = $calc->calculateWithRule($rule, $this->context(['surface' => 500]));

        self::assertSame('99.00', $small->subtotalHt->amount);
        self::assertSame('149.00', $mid->subtotalHt->amount);
        self::assertSame('199.00', $large->subtotalHt->amount);
        self::assertSame(PriceStatus::FINAL, $small->status);
    }

    public function testSurfaceBracketWithoutSurfaceReturnsEstimatedStartingPrice(): void
    {
        $rule = $this->rule(CalculationType::PER_SURFACE_BRACKET, [
            'brackets' => [
                ['max' => 50, 'amount' => '99.00'],
                ['max' => 100, 'amount' => '149.00'],
            ],
        ]);
        $calc = $this->calculator();

        $quote = $calc->calculateWithRule($rule, $this->context(['surface' => null]));

        self::assertSame(PriceStatus::ESTIMATED, $quote->status);
        self::assertSame('99.00', $quote->subtotalHt->amount);
    }

    public function testPerLotAddsBaseAndPerLotAmount(): void
    {
        $rule = $this->rule(CalculationType::PER_LOT, ['base' => '50.00', 'perLot' => '10.00']);
        $calc = $this->calculator();

        $quote = $calc->calculateWithRule($rule, $this->context(['lots' => 3]));

        self::assertSame('80.00', $quote->subtotalHt->amount);
        self::assertSame(PriceStatus::FINAL, $quote->status);
    }

    public function testPerLotWithoutLotsIsEstimated(): void
    {
        $rule = $this->rule(CalculationType::PER_LOT, ['base' => '50.00', 'perLot' => '10.00']);
        $calc = $this->calculator();

        $quote = $calc->calculateWithRule($rule, $this->context(['lots' => null]));

        self::assertSame(PriceStatus::ESTIMATED, $quote->status);
        self::assertSame('60.00', $quote->subtotalHt->amount);
    }

    public function testNoApplicableRuleReturnsPendingReview(): void
    {
        $repo = $this->createStub(PricingRuleRepository::class);
        $repo->method('findApplicable')->willReturn(null);

        $calc = new PriceCalculator($repo, new VatCalculator(), new DiscountCalculator());
        $diagnostic = $this->diagnostic();

        $quote = $calc->calculate($diagnostic, $this->context([]));

        self::assertSame(PriceStatus::PENDING_REVIEW, $quote->status);
        self::assertSame('0.00', $quote->totalTtc->amount);
        self::assertSame('', $quote->ruleVersion);
    }

    public function testBreakdownIsDeterministicForSameInputs(): void
    {
        $rule = $this->rule(CalculationType::FLAT, ['amount' => '99.00']);
        $calc = $this->calculator();

        $a = $calc->calculateWithRule($rule, $this->context(['paidOnline' => true]));
        $b = $calc->calculateWithRule($rule, $this->context(['paidOnline' => true]));

        self::assertSame($a->breakdown, $b->breakdown);
        self::assertSame($a->totalTtc->amount, $b->totalTtc->amount);
    }

    private function calculator(): PriceCalculator
    {
        $repo = $this->createStub(PricingRuleRepository::class);
        return new PriceCalculator($repo, new VatCalculator(), new DiscountCalculator());
    }

    /**
     * @param array<string, mixed> $parameters
     */
    private function rule(CalculationType $type, array $parameters): PricingRule
    {
        return new PricingRule(
            version: 'v1',
            diagnosticId: new Ulid(),
            calculationType: $type,
            parameters: $parameters,
            effectiveFrom: new \DateTimeImmutable('2026-01-01'),
        );
    }

    /**
     * @param array<string, mixed> $overrides
     */
    private function context(array $overrides): PricingContext
    {
        return new PricingContext(
            at: new \DateTimeImmutable($overrides['at'] ?? '2026-02-01'),
            surface: array_key_exists('surface', $overrides) ? $overrides['surface'] : null,
            lots: array_key_exists('lots', $overrides) ? $overrides['lots'] : null,
            postalCode: $overrides['postalCode'] ?? null,
            paidOnline: $overrides['paidOnline'] ?? false,
        );
    }

    private function diagnostic(): Diagnostic
    {
        return new Diagnostic(
            'DPE',
            'Diagnostic DPE',
            'desc',
            DiagnosticCategory::DPE,
            60,
            [],
            new \DateTimeImmutable('2026-01-01'),
        );
    }
}
