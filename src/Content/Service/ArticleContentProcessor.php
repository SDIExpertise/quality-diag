<?php

declare(strict_types=1);

namespace App\Content\Service;

use App\Content\Entity\Article;

final class ArticleContentProcessor
{
    /** @var list<string> */
    public const CATEGORIES = [
        'DPE',
        'Audit énergétique',
        'Amiante',
        'Location',
        'Vente',
        'Réglementation',
    ];

    public function inferCategory(Article $article): string
    {
        $haystack = mb_strtolower($article->title().' '.$article->slug());

        if (str_contains($haystack, 'audit')) {
            return 'Audit énergétique';
        }
        if (str_contains($haystack, 'amiante') || str_contains($haystack, 'plomb') || str_contains($haystack, 'termite')) {
            return 'Amiante';
        }
        if (str_contains($haystack, 'dpe') || str_contains($haystack, 'passoire') || str_contains($haystack, 'énergétique') || str_contains($haystack, 'energetique') || str_contains($haystack, 'rénovation') || str_contains($haystack, 'renovation')) {
            return 'DPE';
        }
        if (str_contains($haystack, 'location') || str_contains($haystack, 'locataire') || str_contains($haystack, 'bailleur') || str_contains($haystack, 'boutin') || str_contains($haystack, 'loyer')) {
            return 'Location';
        }
        if (str_contains($haystack, 'vente') || str_contains($haystack, 'vendre') || str_contains($haystack, 'carrez') || str_contains($haystack, 'acquéreur') || str_contains($haystack, 'acquereur') || str_contains($haystack, 'notaire')) {
            return 'Vente';
        }

        return 'Réglementation';
    }

    /**
     * @return array{
     *     headings: list<array{id: string, text: string, num: string}>,
     *     firstHalf: string,
     *     secondHalf: string,
     *     readingMinutes: int,
     *     readingLabel: string
     * }
     */
    public function process(string $html, ?string $coverImage = null): array
    {
        if (null !== $coverImage && '' !== trim($coverImage)) {
            $html = $this->stripCoverImage($html, $coverImage);
        }

        $plain = trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');
        $wordCount = '' === $plain ? 0 : count(preg_split('/\s+/u', $plain) ?: []);
        $readingMinutes = max(1, (int) round($wordCount / 200));
        $readingLabel = sprintf('%d min', $readingMinutes);

        $tag = preg_match('/<h2\b/i', $html) ? 'h2' : 'h3';
        $headings = [];
        $usedIds = [];
        $index = 0;

        $enriched = preg_replace_callback(
            sprintf('/<(%s)(\b[^>]*)>(.*?)<\/\1>/is', $tag),
            function (array $matches) use (&$headings, &$usedIds, &$index): string {
                $tagName = strtolower($matches[1]);
                $attrs = $matches[2];
                $inner = $matches[3];
                $text = trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags($inner), ENT_QUOTES | ENT_HTML5, 'UTF-8')) ?? '');

                if ('' === $text) {
                    return $matches[0];
                }

                $baseId = $this->slugify($text);
                if ('' === $baseId) {
                    $baseId = 'section-'.($index + 1);
                }

                $id = $baseId;
                $suffix = 2;
                while (isset($usedIds[$id])) {
                    $id = $baseId.'-'.$suffix;
                    ++$suffix;
                }
                $usedIds[$id] = true;
                ++$index;

                $headings[] = [
                    'id' => $id,
                    'text' => $text,
                    'num' => str_pad((string) $index, 2, '0', STR_PAD_LEFT),
                ];

                if (preg_match('/\bid\s*=/i', $attrs)) {
                    $attrs = (string) preg_replace('/\bid\s*=\s*("[^"]*"|\'[^\']*\')/i', 'id="'.$id.'"', $attrs);
                } else {
                    $attrs .= ' id="'.$id.'"';
                }

                return sprintf('<%s%s>%s</%s>', $tagName, $attrs, $inner, $tagName);
            },
            $html,
        ) ?? $html;

        [$firstHalf, $secondHalf] = $this->splitAtMidHeading($enriched, $tag, count($headings));

        return [
            'headings' => $headings,
            'firstHalf' => $firstHalf,
            'secondHalf' => $secondHalf,
            'readingMinutes' => $readingMinutes,
            'readingLabel' => $readingLabel,
        ];
    }

    /** @return array{0: string, 1: string} */
    private function splitAtMidHeading(string $html, string $tag, int $headingCount): array
    {
        if ($headingCount < 3) {
            return [$html, ''];
        }

        $targetIndex = (int) floor($headingCount / 2);
        if (!preg_match_all(sprintf('/<%s\b[^>]*>/i', $tag), $html, $matches, PREG_OFFSET_CAPTURE)) {
            return [$html, ''];
        }

        if (!isset($matches[0][$targetIndex])) {
            return [$html, ''];
        }

        $offset = $matches[0][$targetIndex][1];

        return [
            rtrim(substr($html, 0, $offset)),
            substr($html, $offset),
        ];
    }

    private function stripCoverImage(string $html, string $coverImage): string
    {
        $normalizedCover = ltrim(trim($coverImage), '/');
        $coverBasename = basename($normalizedCover);

        $cleaned = preg_replace_callback(
            '/<img\b[^>]*\bsrc\s*=\s*(["\'])(.*?)\1[^>]*>/i',
            static function (array $m) use ($normalizedCover, $coverBasename): string {
                $src = ltrim(trim($m[2]), '/');
                if ($src === $normalizedCover || ('' !== $coverBasename && basename($src) === $coverBasename)) {
                    return '';
                }

                return $m[0];
            },
            $html,
        ) ?? $html;

        // Remove empty <p> or <figure> wrappers left behind after stripping the cover image
        $cleaned = preg_replace('/<(p|figure)\b[^>]*>\s*(?:&nbsp;|\x{00A0}|<br\s*\/?>)*\s*<\/\1>/iu', '', $cleaned) ?? $cleaned;

        return trim($cleaned);
    }

    private function slugify(string $text): string
    {
        $slug = mb_strtolower($text, 'UTF-8');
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
