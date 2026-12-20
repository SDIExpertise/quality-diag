<?php

declare(strict_types=1);

namespace App\Shared\Twig;

use App\Shared\Money\Money;
use Twig\Extension\AbstractExtension;
use Twig\TwigFilter;

/** Filtre `|money` : « 1 234,50 € » (espace insécable avant le symbole). */
final class MoneyExtension extends AbstractExtension
{
    public function getFilters(): array
    {
        return [new TwigFilter('money', $this->format(...))];
    }

    public function format(?Money $money): string
    {
        if (null === $money) {
            return '—';
        }

        [$int, $dec] = explode('.', $money->amount) + [1 => '00'];
        $negative = str_starts_with($int, '-');
        $int = (string) preg_replace('/\B(?=(\d{3})+(?!\d))/', "\u{202F}", ltrim($int, '-'));
        $symbol = 'EUR' === $money->currency->code ? '€' : $money->currency->code;

        return sprintf("%s%s,%s\u{00A0}%s", $negative ? '−' : '', $int, $dec, $symbol);
    }
}
