<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;
use Symfony\Component\Uid\Ulid;

final class Version0046_cms_seed_categories_tags extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Seed initial categories and tags for the QualityDiag editorial CMS.';
    }

    // Pre-generated RFC4122 UUIDs (stable, deterministic)
    private const CAT_IDS = [
        'dpe-energie'                 => '018d9b01-0000-0000-0000-000000000001',
        'amiante-plomb'               => '018d9b01-0000-0000-0000-000000000002',
        'reglementation-immobiliere'  => '018d9b01-0000-0000-0000-000000000003',
        'guides-pratiques'            => '018d9b01-0000-0000-0000-000000000004',
        'vente-location'              => '018d9b01-0000-0000-0000-000000000005',
        'copropriete'                 => '018d9b01-0000-0000-0000-000000000006',
    ];

    private const TAG_IDS = [
        'dpe'                      => '018d9b02-0000-0000-0000-000000000001',
        'performance-energetique'  => '018d9b02-0000-0000-0000-000000000002',
        'amiante'                  => '018d9b02-0000-0000-0000-000000000003',
        'plomb'                    => '018d9b02-0000-0000-0000-000000000004',
        'loi-carrez'               => '018d9b02-0000-0000-0000-000000000005',
        'erp'                      => '018d9b02-0000-0000-0000-000000000006',
        'termites'                 => '018d9b02-0000-0000-0000-000000000007',
        'electricite'              => '018d9b02-0000-0000-0000-000000000008',
        'gaz'                      => '018d9b02-0000-0000-0000-000000000009',
        'assainissement'           => '018d9b02-0000-0000-0000-000000000010',
        'diagnostic-obligatoire'   => '018d9b02-0000-0000-0000-000000000011',
        'vente-immobiliere'        => '018d9b02-0000-0000-0000-000000000012',
        'location'                 => '018d9b02-0000-0000-0000-000000000013',
        'renovation-energetique'   => '018d9b02-0000-0000-0000-000000000014',
        'audit-energetique'        => '018d9b02-0000-0000-0000-000000000015',
        'copropriete-tag'          => '018d9b02-0000-0000-0000-000000000016',
        'ile-de-france'            => '018d9b02-0000-0000-0000-000000000017',
        'humidite'                 => '018d9b02-0000-0000-0000-000000000018',
        'bilan-thermique'          => '018d9b02-0000-0000-0000-000000000019',
        'achat-immobilier'         => '018d9b02-0000-0000-0000-000000000020',
    ];

    public function up(Schema $schema): void
    {
        // ── Catégories ──────────────────────────────────────────────
        $categories = [
            ['dpe-energie',                'DPE & Énergie',               1],
            ['amiante-plomb',              'Amiante & Plomb',             2],
            ['reglementation-immobiliere', 'Réglementation immobilière',  3],
            ['guides-pratiques',           'Guides pratiques',            4],
            ['vente-location',             'Vente & Location',            5],
            ['copropriete',                'Copropriété',                 6],
        ];

        foreach ($categories as [$slug, $name, $position]) {
            $this->addSql(
                "INSERT INTO article_category (id, parent_id, name, slug, description, position)
                 VALUES (:id, NULL, :name, :slug, NULL, :position)
                 ON CONFLICT (slug) DO NOTHING",
                [
                    'id'       => self::CAT_IDS[$slug],
                    'name'     => $name,
                    'slug'     => $slug,
                    'position' => $position,
                ]
            );
        }

        // ── Tags ─────────────────────────────────────────────────────
        $tags = [
            ['dpe',                     'DPE'],
            ['performance-energetique', 'Performance énergétique'],
            ['amiante',                 'Amiante'],
            ['plomb',                   'Plomb'],
            ['loi-carrez',              'Loi Carrez'],
            ['erp',                     'ERP'],
            ['termites',                'Termites'],
            ['electricite',             'Électricité'],
            ['gaz',                     'Gaz'],
            ['assainissement',          'Assainissement'],
            ['diagnostic-obligatoire',  'Diagnostic obligatoire'],
            ['vente-immobiliere',       'Vente immobilière'],
            ['location',                'Location'],
            ['renovation-energetique',  'Rénovation énergétique'],
            ['audit-energetique',       'Audit énergétique'],
            ['copropriete-tag',         'Copropriété'],
            ['ile-de-france',           'Île-de-France'],
            ['humidite',                'Humidité'],
            ['bilan-thermique',         'Bilan thermique'],
            ['achat-immobilier',        'Achat immobilier'],
        ];

        foreach ($tags as [$slug, $name]) {
            $this->addSql(
                "INSERT INTO article_tag_entity (id, name, slug)
                 VALUES (:id, :name, :slug)
                 ON CONFLICT (slug) DO NOTHING",
                [
                    'id'   => self::TAG_IDS[$slug],
                    'name' => $name,
                    'slug' => $slug,
                ]
            );
        }
    }

    public function down(Schema $schema): void
    {
        foreach (array_values(self::TAG_IDS) as $id) {
            $this->addSql("DELETE FROM article_tag_entity WHERE id = :id", ['id' => $id]);
        }
        foreach (array_values(self::CAT_IDS) as $id) {
            $this->addSql("DELETE FROM article_category WHERE id = :id", ['id' => $id]);
        }
    }
}
