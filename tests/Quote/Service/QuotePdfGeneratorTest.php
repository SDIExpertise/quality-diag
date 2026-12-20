<?php

declare(strict_types=1);

namespace App\Tests\Quote\Service;

use App\Quote\Entity\Quote;
use App\Quote\Enum\QuoteDeliveryChannel;
use App\Quote\Enum\QuoteStatus;
use App\Quote\Service\QuotePdfGenerator;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class QuotePdfGeneratorTest extends KernelTestCase
{
    public function testGeneratesValidPdfBytesAndTracksStatus(): void
    {
        self::bootKernel();
        /** @var QuotePdfGenerator $generator */
        $generator = self::getContainer()->get(QuotePdfGenerator::class);

        $quote = new Quote(
            reference: 'DEV-20261220-1234',
            firstName: 'Jean',
            lastName: 'Lebon',
            email: 'jean.lebon@example.com',
            phone: '06 36 96 25 45',
            postalAddress: '21 bd Robert Thiboust, 77700 Serris',
            consentGiven: true,
            projectType: 'Vente',
            propertyType: 'Maison',
            surface: 90,
            constructionYear: 1978,
            propertyAddress: '21 bd Robert Thiboust, 77700 Serris',
            packageName: 'Pack Vente — Maison',
            items: [
                ['label' => 'Pack Vente — Maison (DPE, Amiante, Électricité, ERP)', 'amount' => '270.00', 'kind' => 'package'],
            ],
            promoCode: 'BIENVENUE10',
            subtotalTtc: '270.00',
            discountTtc: '27.00',
            totalTtc: '243.00',
            deliveryChannel: QuoteDeliveryChannel::PDF,
        );

        self::assertSame('Jean Lebon', $quote->fullName());
        self::assertSame(QuoteStatus::NEW, $quote->status());

        $pdf = $generator->generate($quote);

        self::assertStringStartsWith('%PDF-', $pdf);
        self::assertGreaterThan(1000, strlen($pdf));
    }
}
