<?php

declare(strict_types=1);

namespace App\Content\Service;

/**
 * Converts EditorJS JSON blocks to safe HTML for public rendering.
 *
 * Each block type maps to a Twig-compatible HTML fragment.
 * Custom Quality'Diag blocks (conseil, reglementation) produce branded callouts.
 */
final class BlockRenderer
{
    /** @param array<int, mixed> $blocks */
    public function render(array $blocks): string
    {
        $parts = [];
        foreach ($blocks as $block) {
            if (!is_array($block) || !isset($block['type'])) {
                continue;
            }
            $type = (string) $block['type'];
            $data = is_array($block['data'] ?? null) ? $block['data'] : [];
            $html = match ($type) {
                'paragraph'    => $this->paragraph($data),
                'header'       => $this->header($data),
                'list'         => $this->list($data),
                'image'        => $this->image($data),
                'quote'        => $this->quote($data),
                'delimiter'    => '<hr class="block-delimiter" />',
                'table'        => $this->table($data),
                'code'         => $this->code($data),
                'embed'        => $this->embed($data),
                'conseil'      => $this->callout($data, 'conseil'),
                'reglementation' => $this->callout($data, 'reglementation'),
                default        => '',
            };
            if ($html !== '') {
                $parts[] = $html;
            }
        }

        return implode("\n", $parts);
    }

    private function paragraph(array $data): string
    {
        $text = $this->cleanInline((string) ($data['text'] ?? ''));
        if ($text === '') {
            return '';
        }

        return sprintf('<p class="block-paragraph">%s</p>', $text);
    }

    private function header(array $data): string
    {
        $text = $this->cleanInline((string) ($data['text'] ?? ''));
        $level = max(2, min(6, (int) ($data['level'] ?? 2)));
        if ($text === '') {
            return '';
        }
        $id = $this->slugify($text);

        return sprintf('<h%d id="%s" class="block-heading block-heading--%d">%s</h%d>', $level, $id, $level, $text, $level);
    }

    private function list(array $data): string
    {
        $style = (string) ($data['style'] ?? 'unordered');
        $items = is_array($data['items'] ?? null) ? $data['items'] : [];
        if ([] === $items) {
            return '';
        }

        $tag = $style === 'ordered' ? 'ol' : 'ul';
        $lis = '';
        foreach ($items as $item) {
            $content = is_array($item) ? (string) ($item['content'] ?? '') : (string) $item;
            $lis .= sprintf('<li>%s</li>', $this->cleanInline($content));
        }

        return sprintf('<%s class="block-list block-list--%s">%s</%s>', $tag, $style, $lis, $tag);
    }

    private function image(array $data): string
    {
        $url = (string) ($data['file']['url'] ?? $data['url'] ?? '');
        if ($url === '') {
            return '';
        }
        $caption = $this->cleanText((string) ($data['caption'] ?? ''));
        $alt = $caption ?: 'Image';
        $classes = 'block-image';
        if (!empty($data['stretched'])) {
            $classes .= ' block-image--stretched';
        }
        if (!empty($data['withBorder'])) {
            $classes .= ' block-image--bordered';
        }

        $img = sprintf('<img src="%s" alt="%s" loading="lazy" />', htmlspecialchars($url, ENT_QUOTES), htmlspecialchars($alt, ENT_QUOTES));
        $figcaption = $caption !== '' ? sprintf('<figcaption>%s</figcaption>', $caption) : '';

        return sprintf('<figure class="%s">%s%s</figure>', $classes, $img, $figcaption);
    }

    private function quote(array $data): string
    {
        $text = $this->cleanInline((string) ($data['text'] ?? ''));
        $caption = $this->cleanText((string) ($data['caption'] ?? ''));
        if ($text === '') {
            return '';
        }

        $cite = $caption !== '' ? sprintf('<cite>%s</cite>', $caption) : '';

        return sprintf('<blockquote class="block-quote"><p>%s</p>%s</blockquote>', $text, $cite);
    }

    private function table(array $data): string
    {
        $rows = is_array($data['content'] ?? null) ? $data['content'] : [];
        if ([] === $rows) {
            return '';
        }

        $withHeadings = !empty($data['withHeadings']);
        $html = '<div class="block-table-wrapper"><table class="block-table">';

        foreach ($rows as $i => $row) {
            if (!is_array($row)) {
                continue;
            }
            $isHeader = $withHeadings && $i === 0;
            $html .= $isHeader ? '<thead><tr>' : ($i === 1 && $withHeadings ? '<tbody><tr>' : '<tr>');
            $cellTag = $isHeader ? 'th' : 'td';
            foreach ($row as $cell) {
                $html .= sprintf('<%s>%s</%s>', $cellTag, $this->cleanInline((string) $cell), $cellTag);
            }
            $html .= $isHeader ? '</tr></thead>' : '</tr>';
        }

        if ($withHeadings && count($rows) > 1) {
            $html .= '</tbody>';
        }

        $html .= '</table></div>';

        return $html;
    }

    private function code(array $data): string
    {
        $code = htmlspecialchars((string) ($data['code'] ?? ''), ENT_QUOTES);
        if ($code === '') {
            return '';
        }

        return sprintf('<pre class="block-code"><code>%s</code></pre>', $code);
    }

    private function embed(array $data): string
    {
        $service = strtolower((string) ($data['service'] ?? ''));
        $embed = (string) ($data['embed'] ?? '');
        $caption = $this->cleanText((string) ($data['caption'] ?? ''));

        if ($embed === '') {
            return '';
        }

        // Allow only known video services
        if (!in_array($service, ['youtube', 'vimeo', 'twitter', 'instagram'], true)) {
            return '';
        }

        $safeEmbed = htmlspecialchars($embed, ENT_QUOTES);
        $figcaption = $caption !== '' ? sprintf('<figcaption>%s</figcaption>', $caption) : '';

        return sprintf(
            '<figure class="block-embed block-embed--%s"><div class="block-embed__wrapper"><iframe src="%s" frameborder="0" allowfullscreen loading="lazy"></iframe></div>%s</figure>',
            $service,
            $safeEmbed,
            $figcaption
        );
    }

    private function callout(array $data, string $variant): string
    {
        $text = $this->cleanInline((string) ($data['text'] ?? ''));
        if ($text === '') {
            return '';
        }

        $icon = $variant === 'conseil' ? 'ℹ' : '⚠';
        $label = $variant === 'conseil' ? 'Conseil Quality\'Diag' : 'Réglementation';

        return sprintf(
            '<aside class="block-callout block-callout--%s"><span class="block-callout__icon">%s</span><div class="block-callout__body"><strong class="block-callout__label">%s</strong><p>%s</p></div></aside>',
            $variant,
            $icon,
            $label,
            $text
        );
    }

    /** Strip all tags — used for plain text contexts. */
    private function cleanText(string $input): string
    {
        return htmlspecialchars(strip_tags($input), ENT_QUOTES);
    }

    /**
     * Allow only safe inline tags: strong, em, b, i, a, code, br, mark, s, u.
     * Strips all attributes except href/target on <a>.
     */
    private function cleanInline(string $input): string
    {
        // Allow only safe inline elements
        $allowed = '<strong><em><b><i><code><br><mark><s><u><a>';
        $clean = strip_tags($input, $allowed);

        // Strip all attributes on elements except href/target on <a>
        $clean = (string) preg_replace_callback(
            '/<a\b([^>]*)>/i',
            function (array $m): string {
                $href = '';
                $target = '';
                if (preg_match('/href\s*=\s*(["\'])(.*?)\1/i', $m[1], $hm)) {
                    $url = $hm[2];
                    // Only allow http/https/relative URLs
                    if (preg_match('/^(https?:\/\/|\/)/i', $url)) {
                        $href = ' href="'.htmlspecialchars($url, ENT_QUOTES).'"';
                    }
                }
                if (preg_match('/target\s*=\s*(["\'])_blank\1/i', $m[1])) {
                    $target = ' target="_blank" rel="noopener noreferrer"';
                }

                return '<a'.$href.$target.'>';
            },
            $clean
        );

        // Remove attributes from all other inline tags
        $clean = (string) preg_replace('/<(strong|em|b|i|code|br|mark|s|u)\b[^>]*>/i', '<$1>', $clean);

        return $clean;
    }

    private function slugify(string $text): string
    {
        $slug = mb_strtolower(strip_tags($text), 'UTF-8');
        $slug = strtr($slug, [
            'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e',
            'à' => 'a', 'â' => 'a', 'ä' => 'a',
            'ù' => 'u', 'û' => 'u', 'ü' => 'u',
            'î' => 'i', 'ï' => 'i',
            'ô' => 'o', 'ö' => 'o',
            'ç' => 'c', 'œ' => 'oe', 'æ' => 'ae',
        ]);
        $slug = (string) preg_replace('/[^a-z0-9]+/', '-', $slug);

        return trim($slug, '-');
    }
}
