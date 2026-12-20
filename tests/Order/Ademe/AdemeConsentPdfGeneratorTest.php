<?php

declare(strict_types=1);

namespace App\Tests\Order\Ademe;

use App\Order\Ademe\AdemeConsentPdfGenerator;
use App\Order\Entity\Order;
use App\Order\Entity\OrderItem;
use App\Order\Enum\OrderItemSource;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Shared\Money\Money;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Uid\Ulid;
use Twig\Environment;

final class AdemeConsentPdfGeneratorTest extends KernelTestCase
{
    public function testGeneratesSignedAdemePdfForBothYesAndNo(): void
    {
        self::bootKernel();
        /** @var Environment $twig */
        $twig = self::getContainer()->get('twig');
        $generator = new AdemeConsentPdfGenerator($twig);

        $now = new \DateTimeImmutable('2026-12-20 12:00:00');
        $order = new Order(
            reference: 'QD-2026-0001',
            projectId: new Ulid(),
            propertyId: new Ulid(),
            subtotal: Money::of('170.00'),
            discount: Money::of('0.00'),
            tax: Money::of('0.00'),
            total: Money::of('170.00'),
            pricingSnapshot: [],
            status: OrderStatus::CONFIRMED,
            paymentStatus: OrderPaymentStatus::PENDING,
            createdAt: $now,
        );
        $order->addItem(new OrderItem($order, new Ulid(), OrderItemSource::UNIT, 'DPE', 'Diagnostic de Performance Énergétique (DPE)', 1, Money::of('170.00'), Money::of('0.00'), Money::of('0.00'), Money::of('170.00')));

        self::assertTrue($order->requiresAdemeConsent());

        $order->recordAdemeConsent(true, $now, '127.0.0.1', 'checkout');
        self::assertNotNull($order->ademeToken());
        $pdfYes = $generator->render($order);
        self::assertStringStartsWith('%PDF-', $pdfYes);

        $order->recordAdemeConsent(false, $now, '127.0.0.1', 'link');
        $pdfNo = $generator->render($order);
        self::assertStringStartsWith('%PDF-', $pdfNo);
    }

    public function testSitemapXmlTemplateRendersValidXml(): void
    {
        self::bootKernel();
        /** @var Environment $twig */
        $twig = self::getContainer()->get('twig');

        $xml = $twig->render('content/sitemap.xml.twig', [
            'urls' => [
                ['loc' => 'https://www.qualitydiag.fr/', 'lastmod' => '2026-12-20', 'changefreq' => 'weekly', 'priority' => '1.0'],
            ],
        ]);

        self::assertStringContainsString('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', $xml);
        self::assertStringContainsString('<loc>https://www.qualitydiag.fr/</loc>', $xml);
    }
}
