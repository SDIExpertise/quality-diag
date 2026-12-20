<?php

declare(strict_types=1);

namespace App\Tests\Shared\Twig;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use App\Shared\Money\Money;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Twig\Environment;

final class UiComponentsRenderTest extends KernelTestCase
{
    private function twig(): Environment
    {
        self::bootKernel();

        return self::getContainer()->get('twig');
    }

    public function testCartSummaryRendersLinesAndTotal(): void
    {
        $html = $this->twig()->createTemplate(
            '<twig:CartSummary :lines="lines" :total="total" :hasOnRequest="true" />',
        )->render([
            'lines' => [
                ['label' => 'DPE', 'amount' => Money::of('120'), 'kind' => 'unit'],
                ['label' => 'Amiante', 'amount' => null, 'kind' => 'unit'],
            ],
            'total' => Money::of('120'),
        ]);

        self::assertStringContainsString('DPE', $html);
        self::assertStringContainsString('Sur devis', $html);
        self::assertStringContainsString('120,00', $html);
        self::assertStringContainsString('hors prestations sur devis', $html);
        self::assertStringContainsString('data-controller="price-flash"', $html);
    }

    public function testCartSummaryEmptyState(): void
    {
        $html = $this->twig()->createTemplate('<twig:CartSummary :total="total" />')
            ->render(['total' => Money::of('0')]);

        self::assertStringContainsString('Aucun diagnostic', $html);
    }

    public function testPriceBreakdownHidesZeroDiscount(): void
    {
        $tpl = '<twig:PriceBreakdown :subtotal="s" :discount="d" :vat="v" :total="t" />';
        $vars = ['s' => Money::of('100'), 'd' => Money::of('0'), 'v' => Money::of('20'), 't' => Money::of('120')];

        $html = $this->twig()->createTemplate($tpl)->render($vars);
        self::assertStringNotContainsString('Remise', $html);
        self::assertStringContainsString('120,00', $html);

        $html = $this->twig()->createTemplate($tpl)->render([...$vars, 'd' => Money::of('5')]);
        self::assertStringContainsString('Remise paiement en ligne', $html);
    }

    public function testPaymentMethodSelectorPostsExpectedValues(): void
    {
        $html = $this->twig()->createTemplate('<twig:PaymentMethodSelector selected="online" />')->render([]);

        self::assertStringContainsString('name="payment_mode" value="online"', $html);
        self::assertStringContainsString('name="payment_mode" value="deferred"', $html);
        self::assertSame(1, substr_count($html, 'checked'));
    }

    public function testPropertyFormRendersPrefilledFields(): void
    {
        $html = $this->twig()->createTemplate('<twig:PropertyForm :values="v" />')
            ->render(['v' => ['street' => '1 rue X', 'property_type' => 'house', 'has_garage' => '1']]);

        self::assertStringContainsString('name="street"', $html);
        self::assertStringContainsString('value="1 rue X"', $html);
        self::assertStringContainsString('data-live-name-value="PropertyForm"', $html);
        self::assertStringContainsString('name="property_type" value="house"', $html);
        self::assertStringContainsString('detected-row__pencil', $html);
    }

    public function testDiagnosticCardStatesAndFormContract(): void
    {
        $diag = new Diagnostic('DPE-01', 'DPE', 'Performance énergétique', DiagnosticCategory::DPE, 60, [], new \DateTimeImmutable());
        $tpl = '<twig:DiagnosticCard :diagnostic="d" :price="p" :onRequest="o" :selected="s" :covered="c" />';

        $html = $this->twig()->createTemplate($tpl)->render(['d' => $diag, 'p' => Money::of('99'), 'o' => false, 's' => true, 'c' => false]);
        self::assertStringContainsString('name="diagnostic_ids[]"', $html);
        self::assertStringContainsString('data-model="selectedDiagnosticIds[]"', $html);
        self::assertStringContainsString('is-selected', $html);
        self::assertStringContainsString('99,00', $html);

        $html = $this->twig()->createTemplate($tpl)->render(['d' => $diag, 'p' => null, 'o' => true, 's' => false, 'c' => true]);
        self::assertStringContainsString('Sur devis', $html);
        self::assertStringContainsString('Inclus dans votre pack', $html);
        self::assertStringNotContainsString(' checked', $html);
    }
}
