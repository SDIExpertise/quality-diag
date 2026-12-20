<?php

declare(strict_types=1);

namespace App\Tests\Project\Service;

use App\Project\Enum\ProjectType;
use App\Project\Service\ProjectTypeRegistry;
use PHPUnit\Framework\TestCase;

final class ProjectTypeRegistryTest extends TestCase
{
    private ProjectTypeRegistry $registry;

    protected function setUp(): void
    {
        $this->registry = new ProjectTypeRegistry();
    }

    public function testAllReturnsAllTypes(): void
    {
        $all = $this->registry->all();

        self::assertCount(4, $all);
        self::assertArrayHasKey('sale', $all);
        self::assertArrayHasKey('rental', $all);
        self::assertArrayHasKey('renovation', $all);
        self::assertArrayHasKey('other', $all);
    }

    public function testAllLabelsAreNonEmpty(): void
    {
        foreach ($this->registry->all() as $value => $label) {
            self::assertNotEmpty($label, "Label for '$value' must not be empty.");
        }
    }

    public function testFindReturnsCorrectType(): void
    {
        self::assertSame(ProjectType::SALE, $this->registry->find('sale'));
        self::assertSame(ProjectType::RENTAL, $this->registry->find('rental'));
        self::assertSame(ProjectType::RENOVATION, $this->registry->find('renovation'));
        self::assertSame(ProjectType::OTHER, $this->registry->find('other'));
    }

    public function testFindReturnsNullForUnknownValue(): void
    {
        self::assertNull($this->registry->find('unknown'));
    }
}
