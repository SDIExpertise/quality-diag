<?php

declare(strict_types=1);

namespace App\Tests\Functional;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Twig\Environment;

final class TrackingArchitectureTest extends WebTestCase
{
    public function testHeadInitializesDataLayerAndConsentModeDefaultDeniedBeforeScripts(): void
    {
        $client = static::createClient();
        $client->request('GET', '/politique-confidentialite');

        self::assertResponseIsSuccessful();
        $html = (string) $client->getResponse()->getContent();

        $dlPos = strpos($html, 'window.dataLayer = window.dataLayer || []');
        $consentPos = strpos($html, "gtag('consent', 'default'");
        $importmapPos = strpos($html, 'type="importmap"');
        $tacPos = strpos($html, 'tarteaucitron.init');

        self::assertIsInt($dlPos, 'window.dataLayer must be initialized in <head>');
        self::assertIsInt($consentPos, 'Google Consent Mode v2 default must be set in <head>');
        self::assertStringContainsString("ad_storage: 'denied'", $html);
        self::assertStringContainsString("ad_user_data: 'denied'", $html);
        self::assertStringContainsString("ad_personalization: 'denied'", $html);
        self::assertStringContainsString("analytics_storage: 'denied'", $html);
        self::assertStringContainsString("ads_data_redaction', true", $html);
        self::assertStringContainsString('data-controller="tracking"', $html);
        self::assertStringContainsString('qd-umami-optout', $html);
        self::assertStringContainsString('umami.disabled', $html);

        if (is_int($importmapPos)) {
            self::assertLessThan($importmapPos, $dlPos, 'dataLayer must appear before importmap');
            self::assertLessThan($importmapPos, $consentPos, 'Consent Mode default must appear before importmap');
        }
        if (is_int($tacPos)) {
            self::assertLessThan($tacPos, $consentPos, 'Consent Mode default must appear before Tarteaucitron');
        }
    }

    public function testCookiesPartialSupportsSgtmFirstPartyLoaderAndConsentSync(): void
    {
        self::bootKernel();
        /** @var Environment $twig */
        $twig = static::getContainer()->get(Environment::class);

        $html = $twig->render('_partials/cookies.html.twig', [
            'gtm_id' => 'GTM-TEST123',
            'gtm_server_url' => 'https://data.qualitydiag.fr/',
            'ga4_id' => 'G-IGNORED',
        ]);

        self::assertStringContainsString('https://data.qualitydiag.fr/gtm.js?id=GTM-TEST123', $html);
        self::assertStringContainsString("tarteaucitron.job.push('qd_sgtm')", $html);
        self::assertStringNotContainsString("tarteaucitron.job.push('gtag')", $html);
        self::assertStringContainsString("window.gtag('consent', 'update'", $html);
    }

    public function testTrackingHeadLoadsUmamiWhenConfiguredWithOptOutGuard(): void
    {
        self::bootKernel();
        /** @var Environment $twig */
        $twig = static::getContainer()->get(Environment::class);

        $html = $twig->render('_partials/tracking_head.html.twig', [
            'umami_script_url' => 'https://analytics.qualitydiag.fr/script.js',
            'umami_website_id' => '11111111-2222-3333-4444-555555555555',
            'gtm_server_url' => 'https://data.qualitydiag.fr',
        ]);

        self::assertStringContainsString('https://analytics.qualitydiag.fr/script.js', $html);
        self::assertStringContainsString('11111111-2222-3333-4444-555555555555', $html);
        self::assertStringContainsString("umami.disabled') === '1'", $html);
        self::assertStringContainsString('https://data.qualitydiag.fr', $html);
    }

    public function testCookiesPartialRegistersUmamiReplaysServiceWhenEnabled(): void
    {
        self::bootKernel();
        /** @var Environment $twig */
        $twig = static::getContainer()->get(Environment::class);

        $html = $twig->render('_partials/cookies.html.twig', [
            'gtm_id' => '',
            'gtm_server_url' => '',
            'ga4_id' => '',
            'umami_script_url' => 'https://analytics.sdiexpertise.com/script.js',
            'umami_website_id' => 'e10cd48d-0b8a-476c-b397-cdfa553344ea',
            'umami_replays_enabled' => '1',
            'umami_recorder_url' => '',
            'umami_replays_sample_rate' => '0.25',
            'umami_replays_mask_level' => 'moderate',
        ]);

        self::assertStringContainsString("tarteaucitron.job.push('umami_replays')", $html);
        self::assertStringContainsString('https://analytics.sdiexpertise.com/recorder.js', $html);
        self::assertStringContainsString("setAttribute('data-sample-rate', \"0.25\")", $html);
        self::assertStringContainsString("setAttribute('data-mask-level', \"moderate\")", $html);
    }
}
