<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Mise à jour des grilles tarifaires vitrine (diagnostic_package.discount_rules)
 * vers la grille Liciweb +20 €, plancher 170 €.
 * Structure : nb diagnostics (1–7) × tranche de surface.
 */
final class Version0034_liciweb_pricing extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Tarification Liciweb +20 € (plancher 170 €) : mise à jour des grilles vitrine 1–7 diagnostics.';
    }

    public function up(Schema $schema): void
    {
        // Pack Formule / Vente / Location Appartement → grille nb diags × surface (<60 m² / ≥60 m²)
        $appartGrid = [
            'starting_price_ttc' => 170,
            'col_header'         => 'Nombre de diagnostics',
            'cols'               => ['1 diag', '2 diags', '3 diags', '4 diags', '5 diags', '6 diags', '7 diags'],
            'row_header'         => 'Surface',
            'rows'               => [
                ['label' => '< 60 m²', 'prices' => [170, 210, 250, 310, 350, 400, 450]],
                ['label' => '≥ 60 m²', 'prices' => [170, 230, 270, 320, 370, 420, 470]],
            ],
        ];

        // Pack Formule / Vente / Location Maison → grille nb diags × surface (4 tranches)
        $maisonGrid = [
            'starting_price_ttc' => 170,
            'col_header'         => 'Nombre de diagnostics',
            'cols'               => ['1 diag', '2 diags', '3 diags', '4 diags', '5 diags', '6 diags', '7 diags'],
            'row_header'         => 'Surface habitable',
            'rows'               => [
                ['label' => '< 70 m²',       'prices' => [170, 230, 270, 320, 370, 420, 450]],
                ['label' => '71 – 120 m²',   'prices' => [190, 260, 300, 350, 400, 450, 480]],
                ['label' => '121 – 150 m²',  'prices' => [220, 290, 330, 380, 430, 480, 510]],
                ['label' => '> 150 m²',       'prices' => null],
            ],
        ];

        $appartJson = json_encode($appartGrid, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        $maisonJson = json_encode($maisonGrid, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);

        // Packs appartement (vente, location, formule)
        $this->addSql(
            "UPDATE diagnostic_package SET discount_rules = :grid WHERE name IN ('Pack Vente — Appartement', 'Pack Location — Appartement', 'Pack Formule — Appartement')",
            ['grid' => $appartJson],
        );

        // Packs maison (vente, location, formule)
        $this->addSql(
            "UPDATE diagnostic_package SET discount_rules = :grid WHERE name IN ('Pack Vente — Maison', 'Pack Location — Maison', 'Pack Formule — Maison')",
            ['grid' => $maisonJson],
        );
    }

    public function down(Schema $schema): void
    {
        // Restauration minimale : on ne restaure pas les anciennes grilles ligne par ligne.
        // Ré-exécuter la migration Version0019 en down() puis up() si besoin.
        $this->addSql("SELECT 1"); // no-op
    }
}
