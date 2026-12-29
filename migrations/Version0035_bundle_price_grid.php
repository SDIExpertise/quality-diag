<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Crée la table bundle_price_grid et insère les 5 lignes de la grille Liciweb +20 €.
 * BundlePriceCalculator utilise ces lignes en priorité sur la constante GRID hard-codée.
 */
final class Version0035_bundle_price_grid extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Crée bundle_price_grid + seed Liciweb +20 € (5 configurations).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE bundle_price_grid (
                id         SERIAL PRIMARY KEY,
                grid_key   VARCHAR(32)  NOT NULL UNIQUE,
                label      VARCHAR(64)  NOT NULL,
                prices     JSON         NOT NULL,
                active     BOOLEAN      NOT NULL DEFAULT TRUE,
                updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL
            )
        SQL);

        $rows = [
            ['apartment_small', 'Appartement < 60 m²',    [170, 210, 250, 310, 350, 400, 450]],
            ['apartment_large', 'Appartement ≥ 60 m²',    [170, 230, 270, 320, 370, 420, 470]],
            ['house_xs',        'Maison < 70 m²',          [170, 230, 270, 320, 370, 420, 450]],
            ['house_sm',        'Maison 71–120 m²',        [190, 260, 300, 350, 400, 450, 480]],
            ['house_md',        'Maison 121–150 m²',       [220, 290, 330, 380, 430, 480, 510]],
        ];

        foreach ($rows as [$key, $label, $prices]) {
            $pricesJson = json_encode($prices);
            $this->addSql(
                "INSERT INTO bundle_price_grid (grid_key, label, prices, active, updated_at) VALUES (?, ?, ?, TRUE, NOW())",
                [$key, $label, $pricesJson],
            );
        }
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE bundle_price_grid');
    }
}
