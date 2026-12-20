<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Seed des 7 packs diagnostics avec grilles tarifaires TTC 2D.
 * Source : tarif de référence SDI Expertise 2026.
 * Prix stockés TTC dans discountRules.grid pour affichage vitrine.
 */
final class Version0019_packages_seed extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Seed: packs diagnostics avec grilles tarifaires TTC 2D (vente, location, formule, locaux commerciaux).';
    }

    public function up(Schema $schema): void
    {
        $now = '2026-01-01 00:00:00';

        $packages = [
            [
                'id'           => '01a28faa-2221-632f-2c81-797ed107f7f7',
                'name'         => 'Pack Vente — Appartement',
                'description'  => 'Regroupement complet des diagnostics obligatoires pour la vente d\'un appartement : DPE, Plomb (avant 1949), Amiante (avant 1997), Électricité, Gaz, Termites, ERP. Tarif dégressif selon l\'année de construction.',
                'project_type' => 'sale',
                'priority'     => 1,
                'grid'         => [
                    'starting_price_ttc' => 180,
                    'col_header'         => 'Année de construction',
                    'cols'               => ['Avant 1948', '1948 – 1997', 'Après 1997', 'Moins de 15 ans'],
                    'row_header'         => 'Superficie',
                    'rows'               => [
                        ['label' => 'T1', 'prices' => [290, 210, 190, 180]],
                        ['label' => 'T2', 'prices' => [330, 230, 210, 190]],
                        ['label' => 'T3', 'prices' => [350, 260, 220, 200]],
                        ['label' => 'T4', 'prices' => [380, 290, 250, 210]],
                        ['label' => 'T5', 'prices' => [430, 330, 270, 220]],
                        ['label' => 'T6', 'prices' => [470, 360, 310, 230]],
                        ['label' => 'T7', 'prices' => [500, 410, 350, 240]],
                    ],
                ],
            ],
            [
                'id'           => '01a28faa-2222-19d2-1661-314535bfaaaa',
                'name'         => 'Pack Vente — Maison',
                'description'  => 'Regroupement complet des diagnostics obligatoires pour la vente d\'une maison individuelle : DPE, Plomb (avant 1949), Amiante (avant 1997), Électricité, Gaz, Termites, ERP. Tarif selon surface et ancienneté.',
                'project_type' => 'sale',
                'priority'     => 2,
                'grid'         => [
                    'starting_price_ttc' => 190,
                    'col_header'         => 'Année de construction',
                    'cols'               => ['Avant 1948', '1948 – 1997', 'Après 1997', 'Moins de 15 ans'],
                    'row_header'         => 'Surface habitable',
                    'rows'               => [
                        ['label' => '0 – 50 m²',    'prices' => [330, 240, 210, 190]],
                        ['label' => '51 – 80 m²',   'prices' => [370, 270, 240, 200]],
                        ['label' => '81 – 110 m²',  'prices' => [410, 300, 270, 210]],
                        ['label' => '111 – 140 m²', 'prices' => [440, 330, 290, 240]],
                        ['label' => '141 – 180 m²', 'prices' => [470, 360, 320, 270]],
                        ['label' => '181 – 210 m²', 'prices' => [530, 410, 340, 300]],
                        ['label' => '211 – 250 m²', 'prices' => [560, 430, 360, 340]],
                        ['label' => '251 – 290 m²', 'prices' => [620, 480, 390, 370]],
                        ['label' => 'Au-delà',       'prices' => null],
                    ],
                ],
            ],
            [
                'id'           => '01a28faa-2222-19d2-1661-314535bfaaab',
                'name'         => 'Pack Location — Appartement',
                'description'  => 'Diagnostics obligatoires pour la mise en location d\'un appartement : DPE, Plomb DAAP (avant 1949), Électricité, Gaz, Termites, ERP. Tarif selon nombre de pièces et année de construction.',
                'project_type' => 'rental',
                'priority'     => 1,
                'grid'         => [
                    'starting_price_ttc' => 160,
                    'col_header'         => 'Année de construction',
                    'cols'               => ['Avant 1948', '1948 – 1997', 'Après 1997', 'Moins de 15 ans'],
                    'row_header'         => 'Superficie',
                    'rows'               => [
                        ['label' => 'T1', 'prices' => [230, 190, 170, 160]],
                        ['label' => 'T2', 'prices' => [240, 210, 180, 170]],
                        ['label' => 'T3', 'prices' => [260, 230, 190, 190]],
                        ['label' => 'T4', 'prices' => [280, 240, 210, 200]],
                        ['label' => 'T5', 'prices' => [290, 260, 230, 210]],
                        ['label' => 'T6', 'prices' => [310, 280, 250, 220]],
                        ['label' => 'T7', 'prices' => [350, 310, 270, 240]],
                    ],
                ],
            ],
            [
                'id'           => '01a28faa-2222-19d2-1661-314535bfaaac',
                'name'         => 'Pack Location — Maison',
                'description'  => 'Diagnostics obligatoires pour la mise en location d\'une maison individuelle : DPE, Plomb DAAP (avant 1949), Électricité, Gaz, Termites, ERP, Loi Boutin. Tarif selon surface et ancienneté.',
                'project_type' => 'rental',
                'priority'     => 2,
                'grid'         => [
                    'starting_price_ttc' => 190,
                    'col_header'         => 'Année de construction',
                    'cols'               => ['Avant 1948', '1948 – 1997', 'Après 1997', 'Moins de 15 ans'],
                    'row_header'         => 'Surface habitable',
                    'rows'               => [
                        ['label' => '0 – 50 m²',    'prices' => [300, 260, 220, 190]],
                        ['label' => '51 – 80 m²',   'prices' => [330, 280, 240, 200]],
                        ['label' => '81 – 110 m²',  'prices' => [380, 310, 270, 220]],
                        ['label' => '111 – 140 m²', 'prices' => [400, 350, 300, 250]],
                        ['label' => '141 – 180 m²', 'prices' => [440, 380, 320, 280]],
                        ['label' => '181 – 210 m²', 'prices' => [500, 420, 340, 310]],
                        ['label' => '211 – 250 m²', 'prices' => [530, 470, 380, 360]],
                        ['label' => '251 – 290 m²', 'prices' => [580, 510, 430, 400]],
                        ['label' => 'Au-delà',       'prices' => null],
                    ],
                ],
            ],
            [
                'id'           => '01a28faa-2222-19d2-1661-314535bfaaad',
                'name'         => 'Pack Formule — Appartement',
                'description'  => 'Formule flexible pour appartement : choisissez 1, 2 ou 3 diagnostics parmi notre catalogue. Idéal pour compléter un dossier ou réaliser des diagnostics ponctuels à tarif avantageux.',
                'project_type' => 'renovation',
                'priority'     => 1,
                'grid'         => [
                    'starting_price_ttc' => 170,
                    'col_header'         => 'Nombre de diagnostics',
                    'cols'               => ['1 diagnostic', '2 diagnostics', '3 diagnostics'],
                    'row_header'         => 'Superficie',
                    'rows'               => [
                        ['label' => 'T1 – T3', 'prices' => [170, 190, 210]],
                        ['label' => 'T4 – T6', 'prices' => [200, 230, 260]],
                        ['label' => 'T7',       'prices' => [230, 260, 290]],
                    ],
                ],
            ],
            [
                'id'           => '01a28faa-2222-19d2-1661-314535bfaaae',
                'name'         => 'Pack Formule — Maison',
                'description'  => 'Formule flexible pour maison individuelle : choisissez 1, 2 ou 3 diagnostics parmi notre catalogue. Idéal pour compléter un dossier ou réaliser des diagnostics ponctuels à tarif avantageux.',
                'project_type' => 'renovation',
                'priority'     => 2,
                'grid'         => [
                    'starting_price_ttc' => 170,
                    'col_header'         => 'Nombre de diagnostics',
                    'cols'               => ['1 diagnostic', '2 diagnostics', '3 diagnostics'],
                    'row_header'         => 'Surface habitable',
                    'rows'               => [
                        ['label' => '0 – 110 m²',   'prices' => [170, 190, 210]],
                        ['label' => '111 – 220 m²', 'prices' => [200, 230, 260]],
                        ['label' => '221 – 260 m²', 'prices' => [230, 260, 290]],
                    ],
                ],
            ],
            [
                'id'           => '01a28faa-2222-19d2-1661-314535bfaaaf',
                'name'         => 'Pack Locaux Commerciaux',
                'description'  => 'Diagnostics immobiliers réglementaires pour les locaux commerciaux, bureaux et entrepôts : Amiante DTA, Électricité, ERP. Tarif selon surface et année de construction.',
                'project_type' => 'other',
                'priority'     => 1,
                'grid'         => [
                    'starting_price_ttc' => 170,
                    'col_header'         => 'Année de construction',
                    'cols'               => ['Avant 1997', 'Après 1997'],
                    'row_header'         => 'Surface',
                    'rows'               => [
                        ['label' => '0 – 30 m²',    'prices' => [260, 170]],
                        ['label' => '31 – 70 m²',   'prices' => [290, 200]],
                        ['label' => '71 – 100 m²',  'prices' => [340, 250]],
                        ['label' => '101 – 140 m²', 'prices' => [400, 270]],
                        ['label' => '141 – 190 m²', 'prices' => [430, 300]],
                        ['label' => '191 – 230 m²', 'prices' => [480, 340]],
                        ['label' => '231 – 270 m²', 'prices' => [530, 380]],
                        ['label' => '271 – 310 m²', 'prices' => [600, 440]],
                        ['label' => '311 – 400 m²', 'prices' => [620, 480]],
                        ['label' => 'Au-delà',       'prices' => null],
                    ],
                ],
            ],
        ];

        foreach ($packages as $p) {
            $id = $p['id'];

            $this->addSql(
                'INSERT INTO diagnostic_package (id, name, description, project_type, pricing_mode, fixed_price_amount, fixed_price_currency, discount_rules, conditions, priority, active, valid_from, valid_to, created_at, updated_at) VALUES (:id, :name, :desc, :type, :mode, NULL, NULL, :rules, :cond, :priority, true, NULL, NULL, :now, :now)',
                [
                    'id'       => $id,
                    'name'     => $p['name'],
                    'desc'     => $p['description'],
                    'type'     => $p['project_type'],
                    'mode'     => 'sum_with_discount',
                    'rules'    => json_encode($p['grid'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
                    'cond'     => '{}',
                    'priority' => $p['priority'],
                    'now'      => $now,
                ],
            );
        }
    }

    public function down(Schema $schema): void
    {
        $names = [
            'Pack Vente — Appartement',
            'Pack Vente — Maison',
            'Pack Location — Appartement',
            'Pack Location — Maison',
            'Pack Formule — Appartement',
            'Pack Formule — Maison',
            'Pack Locaux Commerciaux',
        ];

        $placeholders = implode(',', array_fill(0, count($names), '?'));
        $this->addSql("DELETE FROM diagnostic_package WHERE name IN ($placeholders)", $names);
    }
}
