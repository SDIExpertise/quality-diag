<?php

declare(strict_types=1);

namespace App\Project\Enum;

enum ProjectStatus: string
{
    case DRAFT = 'draft';
    case ACTIVE = 'active';
    case ARCHIVED = 'archived';
}
