<?php

declare(strict_types=1);

namespace App\Tests\Content\Service;

use App\Content\Entity\Article;
use App\Content\Service\ArticleContentProcessor;
use PHPUnit\Framework\TestCase;

final class ArticleContentProcessorTest extends TestCase
{
    public function testExtractsHeadingsInjectsUniqueIdsAndSplitsAtMidHeading(): void
    {
        $processor = new ArticleContentProcessor();
        $html = <<<'HTML'
<p>Introduction sur le diagnostic immobilier.</p>
<h2>Qu'est-ce que le DPE ?</h2>
<p>Texte section 1.</p>
<h2>Les obligations en 2026</h2>
<p>Texte section 2.</p>
<h2>Les obligations en 2026</h2>
<p>Texte section 3.</p>
<h2>Conclusion</h2>
<p>Texte final.</p>
HTML;

        $result = $processor->process($html);

        self::assertCount(4, $result['headings']);
        self::assertSame('01', $result['headings'][0]['num']);
        self::assertSame('qu-est-ce-que-le-dpe', $result['headings'][0]['id']);
        self::assertSame('les-obligations-en-2026', $result['headings'][1]['id']);
        self::assertSame('les-obligations-en-2026-2', $result['headings'][2]['id']);
        self::assertSame('conclusion', $result['headings'][3]['id']);

        self::assertStringContainsString('id="qu-est-ce-que-le-dpe"', $result['firstHalf']);
        self::assertStringContainsString('id="les-obligations-en-2026"', $result['firstHalf']);
        self::assertStringNotContainsString('id="les-obligations-en-2026-2"', $result['firstHalf']);

        self::assertStringContainsString('id="les-obligations-en-2026-2"', $result['secondHalf']);
        self::assertStringContainsString('id="conclusion"', $result['secondHalf']);
        self::assertSame('1 min', $result['readingLabel']);
    }

    public function testDoesNotSplitWhenFewerThanThreeHeadings(): void
    {
        $processor = new ArticleContentProcessor();
        $html = '<h2>Section unique</h2><p>Contenu court.</p>';

        $result = $processor->process($html);

        self::assertCount(1, $result['headings']);
        self::assertStringContainsString('id="section-unique"', $result['firstHalf']);
        self::assertSame('', $result['secondHalf']);
    }

    public function testInfersArticleCategories(): void
    {
        $processor = new ArticleContentProcessor();

        self::assertSame('Audit énergétique', $processor->inferCategory(new Article(slug: 'audit-maison', title: 'Audit énergétique obligatoire')));
        self::assertSame('Amiante', $processor->inferCategory(new Article(slug: 'diag-amiante', title: 'Diagnostic amiante avant vente')));
        self::assertSame('DPE', $processor->inferCategory(new Article(slug: 'dpe-2026', title: 'Évolution du DPE en 2026')));
        self::assertSame('Location', $processor->inferCategory(new Article(slug: 'bailleur-obligations', title: 'Diagnostics location bailleur')));
        self::assertSame('Vente', $processor->inferCategory(new Article(slug: 'loi-carrez', title: 'Mesurage loi Carrez pour vendre')));
        self::assertSame('Réglementation', $processor->inferCategory(new Article(slug: 'decret-2026', title: 'Nouveau décret paru au JO')));
    }

    public function testStripsDuplicateCoverImageFromBody(): void
    {
        $processor = new ArticleContentProcessor();
        $html = '<p><img src="/userfiles/image/ma-cover.jpg" alt="cover"></p><p>Intro texte.</p><p><img src="/userfiles/image/autre.jpg" alt="autre"></p>';

        $result = $processor->process($html, '/userfiles/image/ma-cover.jpg');

        self::assertStringNotContainsString('ma-cover.jpg', $result['firstHalf']);
        self::assertStringContainsString('Intro texte.', $result['firstHalf']);
        self::assertStringContainsString('autre.jpg', $result['firstHalf']);
    }
}
