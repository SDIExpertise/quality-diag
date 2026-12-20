<?php

declare(strict_types=1);

namespace App\Diagnostic\Enum;

enum DiagnosticCategory: string
{
    case DPE = 'dpe';
    case AMIANTE = 'amiante';
    case PLOMB = 'plomb';
    case ELECTRICITE = 'electricite';
    case GAZ = 'gaz';
    case TERMITES = 'termites';
    case ERP = 'erp';
    case LOI_CARREZ = 'loi_carrez';
    case LOI_BOUTIN = 'loi_boutin';
    case AUDIT_ENERGETIQUE = 'audit_energetique';
    case AUTRE = 'autre';

    public function label(): string
    {
        return match ($this) {
            self::DPE              => 'DPE',
            self::AMIANTE          => 'Amiante',
            self::PLOMB            => 'Plomb',
            self::ELECTRICITE      => 'Électricité',
            self::GAZ              => 'Gaz',
            self::TERMITES         => 'Termites',
            self::ERP              => 'Risques & Pollutions',
            self::LOI_CARREZ       => 'Loi Carrez',
            self::LOI_BOUTIN       => 'Loi Boutin',
            self::AUDIT_ENERGETIQUE => 'Audit Énergétique',
            self::AUTRE            => 'Autre',
        };
    }
}
