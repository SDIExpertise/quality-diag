<?php

declare(strict_types=1);

namespace App\Tests\Shared\Twig;

use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;
use Twig\Environment;

final class HomePageRenderTest extends KernelTestCase
{
    private function twig(): Environment
    {
        self::bootKernel();
        $request = Request::create('/');
        $request->setSession(new Session(new MockArraySessionStorage()));
        self::getContainer()->get('request_stack')->push($request);

        return self::getContainer()->get('twig');
    }

    public function testHomeRendersContentFooterAndCookieBanner(): void
    {
        $diag = new Diagnostic('DPE', 'DPE', 'Performance énergétique', DiagnosticCategory::cases()[0], 60, [], new \DateTimeImmutable());

        $html = $this->twig()->render('home/index.html.twig', ['diagnostics' => [$diag]]);

        self::assertStringContainsString('Diagnostic immobilier obligatoire', $html);
        self::assertStringContainsString('BIENVENUE10', $html);
        self::assertStringContainsString('Zoulikha Sebaa', $html);
        self::assertStringNotContainsString('S. Durand', $html);
        self::assertStringContainsString('Nos diagnostics', $html);
        self::assertStringContainsString('href="/diagnostics/dpe"', $html);
        self::assertStringContainsString('La confiance de', $html);
        self::assertStringContainsString('Les réponses,', $html);
        self::assertStringContainsString('site-footer', $html);
        self::assertStringContainsString('href="/mentions-legales"', $html);
        self::assertStringContainsString('href="/politique-confidentialite"', $html);
        self::assertStringContainsString('href="/conseils"', $html);
        self::assertStringContainsString('tarteaucitron.init', $html);
        self::assertStringContainsString('Gérer mes cookies', $html);
        self::assertStringNotContainsString('Design System v0.1', $html);
    }

    public function testDesignSystemPageStillRenders(): void
    {
        $html = $this->twig()->render('home/design_system.html.twig', ['now' => new \DateTimeImmutable()]);

        self::assertStringContainsString('Architectural Premium', $html);
    }

    public function testCheckoutLayoutHasNoFooterButKeepsCookieBanner(): void
    {
        $html = $this->twig()->createTemplate(
            "{% extends 'checkout/_layout.html.twig' %}{% block content %}x{% endblock %}",
        )->render(['current_step' => 1]);

        self::assertStringNotContainsString('site-footer', $html);
        self::assertStringContainsString('tarteaucitron.init', $html);
    }

    public function testError404PageRendersWithBackgroundAndPixelButton(): void
    {
        $html = $this->twig()->render('bundles/TwigBundle/Exception/error404.html.twig');

        self::assertStringContainsString('Cette pièce ne figure pas', $html);
        self::assertStringContainsString('qd-error__bg', $html);
        self::assertStringContainsString('qd-nav-pixel-grid', $html);
        self::assertStringContainsString('href="/"', $html);
    }
}
