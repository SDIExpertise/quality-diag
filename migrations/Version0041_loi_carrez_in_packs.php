<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;
use Symfony\Component\Uid\Ulid;

/**
 * Corrections des items de packs pour respecter les règles métiers Vente/Location :
 * - Loi Carrez ajoutée dans Pack Vente (Appartement + Maison) — lot de copropriété
 * - Termites retirée des packs Location (Location = Non selon tableau des règles)
 * - Loi Boutin ajoutée dans Pack Location Appartement (Location vide, résidence principale)
 */
final class Version0041_loi_carrez_in_packs extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Packs: +Loi Carrez Vente, -Termites Location, +Loi Boutin Location Appartement.';
    }

    public function up(Schema $schema): void
    {
        $carrezId        = '01a28faa-2219-0e69-bc71-e8a70f5e1279';
        $termitesId      = '01a28faa-2219-0e69-bc71-e8a70f5e1277';
        $boutinId        = '01a28faa-2219-0e69-bc71-e8a70f5e127a';
        $packVenteAppt   = '01a28faa-2221-632f-2c81-797ed107f7f7';
        $packVenteMaison = '01a28faa-2222-19d2-1661-314535bfaaaa';
        $packLocAppt     = '01a28faa-2222-19d2-1661-314535bfaaab';
        $packLocMaison   = '01a28faa-2222-19d2-1661-314535bfaaac';

        // 1. Fixer l'UUID de Loi Carrez (généré aléatoirement par Version0018)
        $this->addSql(
            'UPDATE pricing_rule SET diagnostic_id = :fixed WHERE diagnostic_id = (SELECT id FROM diagnostic WHERE reference = :ref)',
            ['fixed' => $carrezId, 'ref' => 'LOI-CARREZ'],
        );
        $this->addSql(
            'UPDATE diagnostic SET id = :fixed WHERE reference = :ref AND id <> :fixed',
            ['fixed' => $carrezId, 'ref' => 'LOI-CARREZ'],
        );

        // 2. Loi Carrez dans Pack Vente Appartement et Pack Vente Maison
        foreach ([$packVenteAppt, $packVenteMaison] as $packageId) {
            $this->addSql(
                "INSERT INTO diagnostic_package_item (id, package_id, diagnostic_id, quantity, optional, conditions)
                 SELECT :id, :pkg, :diag, 1, false, '{}'
                 WHERE NOT EXISTS (
                     SELECT 1 FROM diagnostic_package_item WHERE package_id = :pkg AND diagnostic_id = :diag
                 )",
                ['id' => (new Ulid())->toRfc4122(), 'pkg' => $packageId, 'diag' => $carrezId],
            );
        }

        // 3. Supprimer Termites des packs Location (Termites = Non en Location)
        $this->addSql(
            'DELETE FROM diagnostic_package_item WHERE diagnostic_id = :diag AND package_id IN (:pkg1, :pkg2)',
            ['diag' => $termitesId, 'pkg1' => $packLocAppt, 'pkg2' => $packLocMaison],
        );

        // 4. Loi Boutin dans Pack Location Appartement (Location vide, résidence principale)
        $this->addSql(
            "INSERT INTO diagnostic_package_item (id, package_id, diagnostic_id, quantity, optional, conditions)
             SELECT :id, :pkg, :diag, 1, false, '{}'
             WHERE NOT EXISTS (
                 SELECT 1 FROM diagnostic_package_item WHERE package_id = :pkg AND diagnostic_id = :diag
             )",
            ['id' => (new Ulid())->toRfc4122(), 'pkg' => $packLocAppt, 'diag' => $boutinId],
        );
    }

    public function down(Schema $schema): void
    {
        $carrezId        = '01a28faa-2219-0e69-bc71-e8a70f5e1279';
        $termitesId      = '01a28faa-2219-0e69-bc71-e8a70f5e1277';
        $boutinId        = '01a28faa-2219-0e69-bc71-e8a70f5e127a';
        $packVenteAppt   = '01a28faa-2221-632f-2c81-797ed107f7f7';
        $packVenteMaison = '01a28faa-2222-19d2-1661-314535bfaaaa';
        $packLocAppt     = '01a28faa-2222-19d2-1661-314535bfaaab';
        $packLocMaison   = '01a28faa-2222-19d2-1661-314535bfaaac';

        $this->addSql(
            'DELETE FROM diagnostic_package_item WHERE diagnostic_id = :diag AND package_id IN (:pkg1, :pkg2)',
            ['diag' => $carrezId, 'pkg1' => $packVenteAppt, 'pkg2' => $packVenteMaison],
        );
        $this->addSql(
            'DELETE FROM diagnostic_package_item WHERE diagnostic_id = :diag AND package_id = :pkg',
            ['diag' => $boutinId, 'pkg' => $packLocAppt],
        );
        // Termites remis dans Location (rollback)
        foreach ([$packLocAppt, $packLocMaison] as $packageId) {
            $this->addSql(
                "INSERT INTO diagnostic_package_item (id, package_id, diagnostic_id, quantity, optional, conditions)
                 VALUES (:id, :pkg, :diag, 1, false, '{}')",
                ['id' => (new Ulid())->toRfc4122(), 'pkg' => $packageId, 'diag' => $termitesId],
            );
        }
    }
}
