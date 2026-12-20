<?php

declare(strict_types=1);

namespace App\Shared\Twig;

use App\Property\Enum\ConstructionPeriod;
use Twig\Extension\AbstractExtension;
use Twig\TwigFilter;

/** Filtre `|construction_period` : transforme une année entière en libellé de période réglementaire. */
final class ConstructionPeriodExtension extends AbstractExtension
{
    public function getFilters(): array
    {
        return [new TwigFilter('construction_period', $this->format(...))];
    }

    public function format(?int $year): string
    {
        if (null === $year) {
            return '';
        }

        return ConstructionPeriod::fromYear($year)->longLabel();
    }
}
