<?php

declare(strict_types=1);

namespace App\Content\Service;

/**
 * Converts legacy HTML article body into EditorJS block format.
 * Only generates block types loaded in the CMS editor:
 * header, paragraph, list, image, quote, delimiter, table.
 */
final class HtmlToBlocksConverter
{
    public function convert(string $html): array
    {
        if (trim($html) === '') {
            return [];
        }

        $dom = new \DOMDocument();
        libxml_use_internal_errors(true);
        $dom->loadHTML('<meta charset="utf-8">' . $html, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();

        $body = $dom->getElementsByTagName('body')->item(0);
        $root = $body ?? $dom->documentElement ?? $dom;

        $blocks = [];
        foreach ($root->childNodes as $node) {
            foreach ($this->convertNode($node) as $block) {
                $blocks[] = $block;
            }
        }

        return array_values(array_filter($blocks));
    }

    /** @return array<int, array<string, mixed>> */
    private function convertNode(\DOMNode $node): array
    {
        if ($node->nodeType === XML_TEXT_NODE) {
            $text = trim($node->textContent ?? '');
            if ($text === '') {
                return [];
            }
            return [['type' => 'paragraph', 'data' => ['text' => htmlspecialchars($text, ENT_QUOTES | ENT_HTML5)]]];
        }

        if (!$node instanceof \DOMElement) {
            return [];
        }

        return match ($node->tagName) {
            'h1' => [$this->makeHeader($node, 2)],
            'h2' => [$this->makeHeader($node, 2)],
            'h3' => [$this->makeHeader($node, 3)],
            'h4', 'h5', 'h6' => [$this->makeHeader($node, 4)],
            'p' => $this->makeParagraph($node),
            'ul' => [$this->makeList($node, 'unordered')],
            'ol' => [$this->makeList($node, 'ordered')],
            'blockquote' => [$this->makeQuote($node)],
            'hr' => [['type' => 'delimiter', 'data' => []]],
            'table' => [$this->makeTable($node)],
            'figure' => $this->makeFigure($node),
            'img' => [$this->makeImage($node)],
            'pre' => $this->makePre($node),
            'div', 'section', 'article', 'main', 'span' => $this->convertChildren($node),
            default => [],
        };
    }

    /** @return array<int, mixed> */
    private function convertChildren(\DOMElement $node): array
    {
        $blocks = [];
        foreach ($node->childNodes as $child) {
            foreach ($this->convertNode($child) as $block) {
                $blocks[] = $block;
            }
        }
        return $blocks;
    }

    /** @return array<string, mixed> */
    private function makeHeader(\DOMElement $node, int $level): array
    {
        return [
            'type' => 'header',
            'data' => [
                'text' => $this->innerHtml($node),
                'level' => $level,
            ],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    private function makeParagraph(\DOMElement $node): array
    {
        // A paragraph may contain only an image — convert to image block
        $children = iterator_to_array($node->childNodes);
        $nonEmpty = array_filter($children, fn(\DOMNode $n) => !($n->nodeType === XML_TEXT_NODE && trim($n->textContent ?? '') === ''));

        if (count($nonEmpty) === 1) {
            $only = reset($nonEmpty);
            if ($only instanceof \DOMElement && $only->tagName === 'img') {
                return [$this->makeImage($only)];
            }
        }

        $html = trim($this->innerHtml($node));
        if ($html === '') {
            return [];
        }
        return [['type' => 'paragraph', 'data' => ['text' => $html]]];
    }

    /** @return array<string, mixed> */
    private function makeList(\DOMElement $node, string $style): array
    {
        $items = [];
        foreach ($node->childNodes as $child) {
            if (!$child instanceof \DOMElement || $child->tagName !== 'li') {
                continue;
            }
            $items[] = ['content' => $this->innerHtml($child), 'items' => []];
        }
        return ['type' => 'list', 'data' => ['style' => $style, 'items' => $items]];
    }

    /** @return array<string, mixed> */
    private function makeQuote(\DOMElement $node): array
    {
        return [
            'type' => 'quote',
            'data' => [
                'text' => $this->innerHtml($node),
                'caption' => '',
                'alignment' => 'left',
            ],
        ];
    }

    /** @return array<string, mixed> */
    private function makeTable(\DOMElement $node): array
    {
        $content = [];
        foreach ($node->getElementsByTagName('tr') as $tr) {
            $row = [];
            foreach ($tr->childNodes as $cell) {
                if ($cell instanceof \DOMElement && in_array($cell->tagName, ['td', 'th'], true)) {
                    $row[] = $this->innerHtml($cell);
                }
            }
            if ($row !== []) {
                $content[] = $row;
            }
        }
        return ['type' => 'table', 'data' => ['withHeadings' => false, 'content' => $content]];
    }

    /** @return array<int, array<string, mixed>> */
    private function makeFigure(\DOMElement $node): array
    {
        $img = $node->getElementsByTagName('img')->item(0);
        if (!$img instanceof \DOMElement) {
            return $this->convertChildren($node);
        }
        $figcaption = $node->getElementsByTagName('figcaption')->item(0);
        $caption = $figcaption ? trim($figcaption->textContent ?? '') : trim($img->getAttribute('alt'));
        return [[
            'type' => 'image',
            'data' => [
                'file' => ['url' => $img->getAttribute('src')],
                'caption' => $caption,
                'withBorder' => false,
                'withBackground' => false,
                'stretched' => false,
            ],
        ]];
    }

    /** @return array<string, mixed> */
    private function makeImage(\DOMElement $node): array
    {
        return [
            'type' => 'image',
            'data' => [
                'file' => ['url' => $node->getAttribute('src')],
                'caption' => trim($node->getAttribute('alt')),
                'withBorder' => false,
                'withBackground' => false,
                'stretched' => false,
            ],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    private function makePre(\DOMElement $node): array
    {
        $text = $node->textContent ?? '';
        if (trim($text) === '') {
            return [];
        }
        // No code block loaded in editor — wrap in paragraph with preformatted hint
        return [['type' => 'paragraph', 'data' => ['text' => '<code>' . htmlspecialchars($text, ENT_QUOTES | ENT_HTML5) . '</code>']]];
    }

    private function innerHtml(\DOMElement $node): string
    {
        $html = '';
        foreach ($node->childNodes as $child) {
            $html .= $node->ownerDocument->saveHTML($child);
        }
        // Strip meta tag injected for charset
        $html = preg_replace('/<meta charset="utf-8"\s*\/?>/i', '', $html) ?? $html;
        return trim($html);
    }
}
