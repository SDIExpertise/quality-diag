<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Corrige les IDs des diagnostics et packages insérés avec des ULIDs aléatoires
 * lors des migrations 0018 et 0019. Remplace par les UUIDs fixes attendus par 0021.
 */
final class Version0022_fix_seed_ids extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Fix: remplace les ULIDs aléatoires des seeds 0018/0019 par les UUIDs fixes attendus par 0021.';
    }

    public function up(Schema $schema): void
    {
        // --- Diagnostics ---
        // On met à jour pricing_rule.diagnostic_id en premier (FK → diagnostic.id),
        // puis diagnostic.id.
        $diagnostics = [
            'DPE'              => '01a28faa-2219-0e69-bc71-e8a70f5e1270',
            'PLOMB-CREP'       => '01a28faa-2219-0e69-bc71-e8a70f5e1271',
            'AMIANTE-VENTE'    => '01a28faa-2219-0e69-bc71-e8a70f5e1272',
            'AMIANTE-LOCATION' => '01a28faa-2219-0e69-bc71-e8a70f5e1273',
            'AMIANTE-DTA'      => '01a28faa-2219-0e69-bc71-e8a70f5e1274',
            'ELECTRICITE'      => '01a28faa-2219-0e69-bc71-e8a70f5e1275',
            'GAZ'              => '01a28faa-2219-0e69-bc71-e8a70f5e1276',
            'TERMITES'         => '01a28faa-2219-0e69-bc71-e8a70f5e1277',
            'ERP'              => '01a28faa-2219-0e69-bc71-e8a70f5e1278',
            'LOI-BOUTIN'       => '01a28faa-2219-0e69-bc71-e8a70f5e127a',
        ];

        foreach ($diagnostics as $ref => $fixedId) {
            // Met à jour les FK dans pricing_rule avant de toucher au PK
            $this->addSql(
                'UPDATE pricing_rule SET diagnostic_id = :fixed WHERE diagnostic_id = (SELECT id FROM diagnostic WHERE reference = :ref)',
                ['fixed' => $fixedId, 'ref' => $ref],
            );
            $this->addSql(
                'UPDATE diagnostic SET id = :fixed WHERE reference = :ref AND id <> :fixed',
                ['fixed' => $fixedId, 'ref' => $ref],
            );
        }

        // --- Packages ---
        // Pas de lignes dans diagnostic_package_item (migration 0021 n'a jamais réussi),
        // donc on peut mettre à jour le PK directement.
        $packages = [
            'Pack Vente — Appartement'  => '01a28faa-2221-632f-2c81-797ed107f7f7',
            'Pack Vente — Maison'       => '01a28faa-2222-19d2-1661-314535bfaaaa',
            'Pack Location — Appartement' => '01a28faa-2222-19d2-1661-314535bfaaab',
            'Pack Location — Maison'    => '01a28faa-2222-19d2-1661-314535bfaaac',
            'Pack Formule — Appartement' => '01a28faa-2222-19d2-1661-314535bfaaad',
            'Pack Formule — Maison'     => '01a28faa-2222-19d2-1661-314535bfaaae',
            'Pack Locaux Commerciaux'   => '01a28faa-2222-19d2-1661-314535bfaaaf',
        ];

        foreach ($packages as $name => $fixedId) {
            $this->addSql(
                'UPDATE diagnostic_package SET id = :fixed WHERE name = :name AND id <> :fixed',
                ['fixed' => $fixedId, 'name' => $name],
            );
        }
    }

    public function down(Schema $schema): void
    {
        // Pas de rollback : les anciens IDs étaient aléatoires et non récupérables.
        $this->addSql('SELECT 1');
    }
}
