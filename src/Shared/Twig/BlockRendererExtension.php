<?php

declare(strict_types=1);

namespace App\Shared\Twig;

use App\Content\Service\BlockRenderer;
use Twig\Extension\AbstractExtension;
use Twig\TwigFilter;

/** Filtre `|cms_blocks` : convertit les blocks EditorJS JSON en HTML. */
final class BlockRendererExtension extends AbstractExtension
{
    public function __construct(private readonly BlockRenderer $renderer)
    {
    }

    public function getFilters(): array
    {
        return [
            new TwigFilter('cms_blocks', $this->render(...), ['is_safe' => ['html']]),
        ];
    }

    /** @param array<int, mixed> $blocks */
    public function render(array $blocks): string
    {
        return $this->renderer->render($blocks);
    }
}
