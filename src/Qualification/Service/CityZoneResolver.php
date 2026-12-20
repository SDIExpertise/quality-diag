<?php

declare(strict_types=1);

namespace App\Qualification\Service;

use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Résolution des zones réglementaires par code postal (source : base SDI prod `city`).
 * Permet d'activer automatiquement Termites (arrêtés préfectoraux) et Assainissement.
 */
final class CityZoneResolver
{
    /** @var array<string, array{termites: bool, assainissement: bool}>|null */
    private ?array $zones = null;

    public function __construct(
        #[Autowire('%kernel.project_dir%/data/zones/city_zones.json')]
        private readonly ?string $dataFile = null,
    ) {
    }

    public function isTermitesZone(?string $postalCode): bool
    {
        $entry = $this->lookup($postalCode);

        return $entry['termites'] ?? false;
    }

    public function isAssainissementZone(?string $postalCode): bool
    {
        $entry = $this->lookup($postalCode);

        return $entry['assainissement'] ?? false;
    }

    /** @return array{termites: bool, assainissement: bool}|null */
    private function lookup(?string $postalCode): ?array
    {
        $zip = trim((string) ($postalCode ?? ''));
        if ('' === $zip) {
            return null;
        }

        $zones = $this->load();

        return $zones[$zip] ?? null;
    }

    /** @return array<string, array{termites: bool, assainissement: bool}> */
    private function load(): array
    {
        if (null !== $this->zones) {
            return $this->zones;
        }

        $path = $this->dataFile ?? dirname(__DIR__, 3).'/data/zones/city_zones.json';
        if (!is_file($path)) {
            return $this->zones = [];
        }

        $decoded = json_decode((string) file_get_contents($path), true);

        return $this->zones = is_array($decoded) ? $decoded : [];
    }
}
