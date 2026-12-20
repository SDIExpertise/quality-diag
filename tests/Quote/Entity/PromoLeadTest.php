<?php

declare(strict_types=1);

namespace App\Tests\Quote\Entity;

use App\Quote\Entity\PromoLead;
use PHPUnit\Framework\TestCase;

final class PromoLeadTest extends TestCase
{
    public function testNormalizesEmailPhoneAndPromoCode(): void
    {
        $lead = new PromoLead(
            email: '  Jean.Lebon@Example.COM ',
            phone: ' 06 12 34 56 78 ',
            propertyType: 'Maison',
            projectType: 'Vente',
            promoCode: 'bienvenue10',
        );

        self::assertSame('jean.lebon@example.com', $lead->email());
        self::assertSame('06 12 34 56 78', $lead->phone());
        self::assertSame('Maison', $lead->propertyType());
        self::assertSame('Vente', $lead->projectType());
        self::assertSame('BIENVENUE10', $lead->promoCode());
        self::assertTrue($lead->isConsentGiven());
    }
}
