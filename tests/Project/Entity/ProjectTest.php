<?php

declare(strict_types=1);

namespace App\Tests\Project\Entity;

use App\Project\Entity\Project;
use App\Project\Enum\ProjectStatus;
use App\Project\Enum\ProjectType;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class ProjectTest extends TestCase
{
    public function testDefaultsOnConstruction(): void
    {
        $project = new Project(ProjectType::SALE);

        self::assertInstanceOf(Ulid::class, $project->id());
        self::assertSame(ProjectType::SALE, $project->type());
        self::assertNull($project->propertyId());
        self::assertNull($project->additionalInformation());
        self::assertSame(ProjectStatus::DRAFT, $project->status());
        self::assertInstanceOf(\DateTimeImmutable::class, $project->createdAt());
    }

    public function testConstructionWithAllFields(): void
    {
        $propertyId = new Ulid();
        $project = new Project(ProjectType::RENOVATION, $propertyId, 'Rénovation complète cuisine et salle de bain');

        self::assertSame(ProjectType::RENOVATION, $project->type());
        self::assertTrue($propertyId->equals($project->propertyId()));
        self::assertSame('Rénovation complète cuisine et salle de bain', $project->additionalInformation());
    }

    public function testUpdateType(): void
    {
        $project = new Project(ProjectType::SALE);
        $project->updateType(ProjectType::RENTAL);

        self::assertSame(ProjectType::RENTAL, $project->type());
    }

    public function testAttachProperty(): void
    {
        $project = new Project(ProjectType::SALE);
        $propertyId = new Ulid();
        $project->attachProperty($propertyId);

        self::assertTrue($propertyId->equals($project->propertyId()));
    }

    public function testUpdateAdditionalInformationTrimsWhitespace(): void
    {
        $project = new Project(ProjectType::RENOVATION);
        $project->updateAdditionalInformation('  travaux toiture  ');

        self::assertSame('travaux toiture', $project->additionalInformation());
    }

    public function testUpdateAdditionalInformationEmptyStringBecomesNull(): void
    {
        $project = new Project(ProjectType::RENOVATION, null, 'texte initial');
        $project->updateAdditionalInformation('   ');

        self::assertNull($project->additionalInformation());
    }

    public function testUpdateAdditionalInformationNullResetsToNull(): void
    {
        $project = new Project(ProjectType::RENOVATION, null, 'texte initial');
        $project->updateAdditionalInformation(null);

        self::assertNull($project->additionalInformation());
    }

    public function testActivateChangesStatus(): void
    {
        $project = new Project(ProjectType::SALE);
        $project->activate();

        self::assertSame(ProjectStatus::ACTIVE, $project->status());
    }

    public function testArchiveChangesStatus(): void
    {
        $project = new Project(ProjectType::RENTAL);
        $project->archive();

        self::assertSame(ProjectStatus::ARCHIVED, $project->status());
    }

    public function testEachProjectHasUniqueId(): void
    {
        $a = new Project(ProjectType::SALE);
        $b = new Project(ProjectType::SALE);

        self::assertFalse($a->id()->equals($b->id()));
    }
}
