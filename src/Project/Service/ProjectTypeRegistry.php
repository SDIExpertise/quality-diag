<?php

declare(strict_types=1);

namespace App\Project\Service;

use App\Project\Enum\ProjectType;

final class ProjectTypeRegistry
{
    /**
     * Returns all project types with their display label.
     *
     * @return array<string, string> value => label
     */
    public function all(): array
    {
        $result = [];
        foreach (ProjectType::cases() as $type) {
            $result[$type->value] = $type->label();
        }

        return $result;
    }

    public function find(string $value): ?ProjectType
    {
        return ProjectType::tryFrom($value);
    }
}
