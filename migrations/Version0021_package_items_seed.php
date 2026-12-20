<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;
use Symfony\Component\Uid\Ulid;

/**
 * Seed des items de chaque pack (liaison pack ↔ diagnostic).
 * Sans ces lignes, CartManager::addPackage() retourne vide et le panier reste vide.
 */
final class Version0021_package_items_seed extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Seed: items des packs diagnostics (diagnostic_package_item).';
    }

    public function up(Schema $schema): void
    {
        // --- Étape 1 : fixer les IDs des diagnostics (0019 les insère avec des ULIDs aléatoires) ---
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
            $this->addSql(
                'UPDATE pricing_rule SET diagnostic_id = :fixed WHERE diagnostic_id = (SELECT id FROM diagnostic WHERE reference = :ref)',
                ['fixed' => $fixedId, 'ref' => $ref],
            );
            $this->addSql(
                'UPDATE diagnostic SET id = :fixed WHERE reference = :ref AND id <> :fixed',
                ['fixed' => $fixedId, 'ref' => $ref],
            );
        }

        // --- Étape 2 : fixer les IDs des packages (0019 les insère avec des ULIDs aléatoires) ---
        $packages = [
            'Pack Vente — Appartement'    => '01a28faa-2221-632f-2c81-797ed107f7f7',
            'Pack Vente — Maison'         => '01a28faa-2222-19d2-1661-314535bfaaaa',
            'Pack Location — Appartement' => '01a28faa-2222-19d2-1661-314535bfaaab',
            'Pack Location — Maison'      => '01a28faa-2222-19d2-1661-314535bfaaac',
            'Pack Formule — Appartement'  => '01a28faa-2222-19d2-1661-314535bfaaad',
            'Pack Formule — Maison'       => '01a28faa-2222-19d2-1661-314535bfaaae',
            'Pack Locaux Commerciaux'     => '01a28faa-2222-19d2-1661-314535bfaaaf',
        ];
        foreach ($packages as $name => $fixedId) {
            $this->addSql(
                'UPDATE diagnostic_package SET id = :fixed WHERE name = :name AND id <> :fixed',
                ['fixed' => $fixedId, 'name' => $name],
            );
        }

        // --- Étape 3 : seed des items (les IDs sont maintenant garantis) ---
        // IDs packages (voir Version0019)
        $packVenteAppt   = '01a28faa-2221-632f-2c81-797ed107f7f7';
        $packVenteMaison = '01a28faa-2222-19d2-1661-314535bfaaaa';
        $packLocAppt     = '01a28faa-2222-19d2-1661-314535bfaaab';
        $packLocMaison   = '01a28faa-2222-19d2-1661-314535bfaaac';
        $packFormAppt    = '01a28faa-2222-19d2-1661-314535bfaaad';
        $packFormMaison  = '01a28faa-2222-19d2-1661-314535bfaaae';
        $packLocaux      = '01a28faa-2222-19d2-1661-314535bfaaaf';

        // IDs diagnostics
        $dpe      = '01a28faa-2219-0e69-bc71-e8a70f5e1270';
        $plomb    = '01a28faa-2219-0e69-bc71-e8a70f5e1271';
        $amVente  = '01a28faa-2219-0e69-bc71-e8a70f5e1272';
        $amLoc    = '01a28faa-2219-0e69-bc71-e8a70f5e1273';
        $amDta    = '01a28faa-2219-0e69-bc71-e8a70f5e1274';
        $elec     = '01a28faa-2219-0e69-bc71-e8a70f5e1275';
        $gaz      = '01a28faa-2219-0e69-bc71-e8a70f5e1276';
        $termites = '01a28faa-2219-0e69-bc71-e8a70f5e1277';
        $erp      = '01a28faa-2219-0e69-bc71-e8a70f5e1278';
        $boutin   = '01a28faa-2219-0e69-bc71-e8a70f5e127a';

        $items = [
            // Pack Vente — Appartement : DPE, Plomb, Amiante vente, Élec, Gaz, Termites, ERP
            [$packVenteAppt, $dpe,      1, false],
            [$packVenteAppt, $plomb,    1, false],
            [$packVenteAppt, $amVente,  1, false],
            [$packVenteAppt, $elec,     1, false],
            [$packVenteAppt, $gaz,      1, false],
            [$packVenteAppt, $termites, 1, false],
            [$packVenteAppt, $erp,      1, false],

            // Pack Vente — Maison : mêmes diagnostics
            [$packVenteMaison, $dpe,      1, false],
            [$packVenteMaison, $plomb,    1, false],
            [$packVenteMaison, $amVente,  1, false],
            [$packVenteMaison, $elec,     1, false],
            [$packVenteMaison, $gaz,      1, false],
            [$packVenteMaison, $termites, 1, false],
            [$packVenteMaison, $erp,      1, false],

            // Pack Location — Appartement : DPE, Plomb DAAP, Amiante loc, Élec, Gaz, Termites, ERP
            [$packLocAppt, $dpe,      1, false],
            [$packLocAppt, $plomb,    1, false],
            [$packLocAppt, $amLoc,    1, false],
            [$packLocAppt, $elec,     1, false],
            [$packLocAppt, $gaz,      1, false],
            [$packLocAppt, $termites, 1, false],
            [$packLocAppt, $erp,      1, false],

            // Pack Location — Maison : + Loi Boutin
            [$packLocMaison, $dpe,      1, false],
            [$packLocMaison, $plomb,    1, false],
            [$packLocMaison, $amLoc,    1, false],
            [$packLocMaison, $elec,     1, false],
            [$packLocMaison, $gaz,      1, false],
            [$packLocMaison, $termites, 1, false],
            [$packLocMaison, $erp,      1, false],
            [$packLocMaison, $boutin,   1, false],

            // Pack Formule — Appartement : DPE + Élec + Gaz (optionnels)
            [$packFormAppt, $dpe,  1, true],
            [$packFormAppt, $elec, 1, true],
            [$packFormAppt, $gaz,  1, true],

            // Pack Formule — Maison : idem
            [$packFormMaison, $dpe,  1, true],
            [$packFormMaison, $elec, 1, true],
            [$packFormMaison, $gaz,  1, true],

            // Pack Locaux Commerciaux : Amiante DTA, Élec, ERP
            [$packLocaux, $amDta, 1, false],
            [$packLocaux, $elec,  1, false],
            [$packLocaux, $erp,   1, false],
        ];

        foreach ($items as [$packageId, $diagnosticId, $qty, $optional]) {
            $this->addSql(
                'INSERT INTO diagnostic_package_item (id, package_id, diagnostic_id, quantity, optional, conditions) VALUES (:id, :pkg, :diag, :qty, :opt, :cond)',
                [
                    'id'   => (new Ulid())->toRfc4122(),
                    'pkg'  => $packageId,
                    'diag' => $diagnosticId,
                    'qty'  => $qty,
                    'opt'  => $optional ? 'true' : 'false',
                    'cond' => '{}',
                ],
                [
                    'opt' => \Doctrine\DBAL\ParameterType::BOOLEAN,
                ],
            );
        }
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DELETE FROM diagnostic_package_item');
    }
}
