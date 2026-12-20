<?php

declare(strict_types=1);

namespace App\Tests\Content\Entity;

use App\Content\Entity\TeamMember;
use PHPUnit\Framework\TestCase;

final class TeamMemberTest extends TestCase
{
    public function testInitialsAndDepartmentLabel(): void
    {
        $founder = new TeamMember('zoulikha-sebaa', 'Zoulikha Sebaa', 'Fondatrice', TeamMember::DEPT_DIRECTION, false, 1);
        self::assertSame('ZS', $founder->initials());
        self::assertSame('Zoulikha', $founder->firstName());
        self::assertSame('Direction', $founder->departmentLabel());
        self::assertSame('Zoulikha Sebaa', (string) $founder);

        $tech = new TeamMember('sebastien', 'Sébastien', 'Diagnostiqueur certifié', TeamMember::DEPT_TECHNICIAN, true, 3);
        self::assertSame('SÉ', $tech->initials());
        self::assertTrue($tech->isCertified());
    }

    public function testCertificationsTextRoundTrip(): void
    {
        $tech = new TeamMember('lucas', 'Lucas', 'Diagnostiqueur certifié', TeamMember::DEPT_TECHNICIAN, true, 5);
        $tech->setCertificationsText("Amiante sans mention | N° 3664 | DEKRA Certification | Valide jusqu'au 23 mars 2033\nDPE sans mention | N° 3664 | DEKRA Certification | Valide jusqu'au 14 juin 2033");

        self::assertCount(2, $tech->certifications());
        self::assertSame('Amiante sans mention', $tech->certifications()[0]['domain']);
        self::assertSame('N° 3664', $tech->certifications()[0]['number']);
        self::assertStringContainsString('DEKRA Certification', $tech->getCertificationsText());
    }
}
