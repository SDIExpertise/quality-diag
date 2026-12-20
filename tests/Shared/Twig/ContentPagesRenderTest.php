<?php

declare(strict_types=1);

namespace App\Tests\Shared\Twig;

use App\Content\Entity\Article;
use App\Content\Entity\Commune;
use App\Content\Entity\ContentPage;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;
use Twig\Environment;

final class ContentPagesRenderTest extends KernelTestCase
{
    private function twig(): Environment
    {
        self::bootKernel();
        $request = Request::create('/');
        $request->setSession(new Session(new MockArraySessionStorage()));
        self::getContainer()->get('request_stack')->push($request);

        return self::getContainer()->get('twig');
    }

    public function testConseilsIndexAndArticleRender(): void
    {
        $article = new Article(1, 'dpe-2026', 'DPE 2026 : les règles', '<p>Contenu <strong>DPE</strong>.</p>', '/userfiles/image/actu-renov.jpg', new \DateTimeImmutable('2026-10-01'));
        $guide = new ContentPage(1, 'guide-dpe', 'Guide DPE', '<p>Guide complet</p>', 'Meta DPE', 'DPE');

        $indexHtml = $this->twig()->render('content/conseils_index.html.twig', [
            'articles' => [$article],
            'guides' => [$guide],
        ]);
        self::assertStringContainsString('DPE 2026 : les règles', $indexHtml);
        self::assertStringContainsString('href="/conseils/dpe-2026"', $indexHtml);
        self::assertStringContainsString('href="/guides/guide-dpe"', $indexHtml);

        $showHtml = $this->twig()->render('content/conseil_show.html.twig', [
            'article' => $article,
            'recent' => [$article],
        ]);
        self::assertStringContainsString('Contenu <strong>DPE</strong>.', $showHtml);
    }

    public function testCabinetLegalAndContactPagesRender(): void
    {
        $twig = $this->twig();

        $cabinet = $twig->render('content/cabinet.html.twig', ['page' => null]);
        self::assertStringContainsString('SDI Expertise', $cabinet);
        self::assertStringContainsString('id="engagements"', $cabinet);

        $mentions = $twig->render('content/mentions_legales.html.twig', ['legacyPage' => null]);
        self::assertStringContainsString('Éditeur du site', $mentions);

        $conf = $twig->render('content/confidentialite.html.twig');
        self::assertStringContainsString('id="cookies"', $conf);
        self::assertStringContainsString('politique-confidentialite-QUALITY-DIAG.pdf', $conf);

        $contact = $twig->render('content/contact.html.twig', [
            'values' => ['name' => '', 'email' => '', 'phone' => '', 'subject' => '', 'message' => ''],
            'errors' => [],
            'sent' => false,
        ]);
        self::assertStringContainsString('01 60 43 48 29', $contact);
    }

    public function testCommunesPagesRender(): void
    {
        $commune = new Commune(1, 'serris-77700', 'Serris', '77700', '<p>Intervention Serris.</p>', 48.84, 2.78, null);
        $twig = $this->twig();

        $index = $twig->render('content/communes_index.html.twig', ['communes' => [$commune]]);
        self::assertStringContainsString('href="/diagnostic-immobilier/serris-77700"', $index);

        $show = $twig->render('content/commune_show.html.twig', ['commune' => $commune]);
        self::assertStringContainsString('Intervention Serris.', $show);
    }
}
