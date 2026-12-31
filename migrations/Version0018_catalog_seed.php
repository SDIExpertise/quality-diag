<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;
use Symfony\Component\Uid\Ulid;

/**
 * Seed catalogue de diagnostics + grilles tarifaires v1.
 * Tarifs issus de la base de référence de production (2026-12-18).
 * Tranches par surface m2 uniformes (maison) — pas de distinction par pièce.
 * ERP, Audit énergie, DTG, PPT : prix fixe (FLAT).
 */
final class Version0018_catalog_seed extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Seed: catalogue diagnostics immobiliers + grilles tarifaires v1.';
    }

    public function up(Schema $schema): void
    {
        $now = '2026-01-01 00:00:00';

        // ----------------------------------------------------------------
        // Diagnostics — (reference, name, description, category, duration)
        // ----------------------------------------------------------------
        $catalog = [
            ['DPE', 'Diagnostic de Performance Énergétique (DPE)',
                "Le DPE est devenu un outil central dans la transition énergétique des logements. Obligatoire lors de toute vente ou location, il mesure la consommation d'énergie et l'impact climatique du bien.",
                'dpe', 60],
            ['PLOMB-CREP', 'Diagnostic Plomb (CREP)',
                "Obligatoire pour tout bien dont le permis de construire est antérieur au 1er janvier 1949, le CREP identifie la présence de plomb dans les peintures afin de prévenir les risques d'intoxication.",
                'plomb', 45],
            ['AMIANTE-VENTE', 'Diagnostic Amiante Avant Vente (DAAV)',
                "Obligatoire pour les biens construits avant le 1er juillet 1997, le DAAV identifie la présence d'amiante, substance toxique classée cancérigène.",
                'amiante', 30],
            ['AMIANTE-LOCATION', 'Diagnostic Amiante Avant Location (DAPP)',
                "Le Diagnostic Amiante des Parties Privatives est obligatoire avant toute location d'un logement dont le permis de construire est antérieur au 1er juillet 1997.",
                'amiante', 30],
            ['AMIANTE-DTA', 'Diagnostic Technique Amiante (DTA)',
                "Le DTA est obligatoire pour les immeubles de rapport, locaux professionnels et parties communes dont le permis de construire est antérieur au 1er juillet 1997.",
                'amiante', 120],
            ['ELECTRICITE', 'Diagnostic Électricité',
                "Obligatoire lors d'une vente ou d'une location pour toute installation électrique de plus de 15 ans, ce diagnostic évalue l'état et la sécurité de l'installation intérieure.",
                'electricite', 60],
            ['GAZ', 'Diagnostic Gaz',
                "Obligatoire pour les logements dotés d'une installation de gaz de plus de 15 ans, ce diagnostic vérifie l'état de l'installation et prévient les risques d'explosion ou d'intoxication.",
                'gaz', 30],
            ['TERMITES', 'Diagnostic Termites',
                "Obligatoire dans les zones délimitées par arrêté préfectoral, ce diagnostic identifie la présence de termites pouvant fragiliser la structure du bâtiment.",
                'termites', 30],
            ['ERP', 'État des Risques et Pollutions (ERP)',
                "L'ERP informe l'acquéreur ou le locataire sur les risques naturels, miniers, technologiques, sismiques et de pollution auxquels le bien est exposé.",
                'erp', 15],
            ['LOI-CARREZ', 'Diagnostic Loi Carrez',
                "Obligatoire pour toute vente d'un lot en copropriété, ce diagnostic certifie la surface privative du bien selon la méthode définie par la loi Carrez de 1996.",
                'loi_carrez', 60],
            ['LOI-BOUTIN', 'Diagnostic Loi Boutin',
                "Obligatoire pour toute location vide à usage de résidence principale, ce diagnostic mesure la surface habitable du logement conformément à la loi Boutin.",
                'loi_boutin', 45],
            ['MERULE', 'Diagnostic Mérule',
                "Obligatoire dans les zones délimitées par arrêté préfectoral, ce diagnostic détecte la présence de mérule, champignon destructeur des matériaux en bois.",
                'autre', 30],
            ['ETAT-PARASITAIRE', 'Diagnostic État Parasitaire',
                "Ce diagnostic identifie la présence de parasites du bois (termites, capricornes, mérule…) et évalue l'état structurel des charpentes et planchers.",
                'autre', 60],
            ['ASSAINISSEMENT', 'Diagnostic Assainissement',
                "Obligatoire pour tout bien non raccordé au réseau public, ce diagnostic vérifie la conformité et le bon fonctionnement du système d'assainissement non collectif.",
                'autre', 60],
            ['AUDIT-ENERGETIQUE', 'Audit Énergétique',
                "L'audit énergétique accompagne les propriétaires de maisons individuelles classées E, F ou G dans leur projet de rénovation, en proposant un parcours de travaux chiffré.",
                'audit_energetique', 240],
            ['DTG', 'Diagnostic Technique Global (DTG)',
                "Outil stratégique pour les copropriétés, le DTG dresse un état complet du bâtiment, identifie les travaux nécessaires et anticipe les besoins à 10 ans.",
                'autre', 480],
            ['PPT', 'Plan Pluriannuel de Travaux (PPT)',
                "Obligatoire pour les copropriétés de plus de 15 ans, le PPT établit la liste des travaux nécessaires sur 10 ans et leur prévisionnel budgétaire.",
                'autre', 480],
        ];

        // ----------------------------------------------------------------
        // Grilles tarifaires — tranches m2 (source: base de référence prod)
        // CalculationType::PER_SURFACE_BRACKET : max=null → tranche finale
        // Montants HT en €, issus des tarifs prod divisés par 100 (centimes)
        // ----------------------------------------------------------------
        $brackets = static function (array $prices): string {
            // $prices : [[max, amount], ..., [null, amount]]
            $items = [];
            foreach ($prices as [$max, $amount]) {
                $item = sprintf('"amount":"%s"', $amount);
                if (null !== $max) {
                    $item = '"max":' . $max . ',' . $item;
                }
                $items[] = '{' . $item . '}';
            }
            return '{"brackets":[' . implode(',', $items) . ']}';
        };

        $flat = static function (string $amount): string {
            return sprintf('{"amount":"%s"}', $amount);
        };

        // Tranches m2 communes : 0-30 / 30-70 / 70-120 / 120-180 / 180-250 / 250-300 / 300+
        $pricing = [
            // ref                => [type, params_callback_result]
            'DPE'               => ['per_surface_bracket', $brackets([[30,'70.00'],[70,'80.00'],[120,'95.00'],[180,'105.00'],[250,'115.00'],[300,'135.00'],[null,'155.00']])],
            'PLOMB-CREP'        => ['per_surface_bracket', $brackets([[30,'60.00'],[70,'65.00'],[120,'70.00'],[180,'70.00'],[250,'70.00'],[300,'80.00'],[null,'80.00']])],
            'AMIANTE-VENTE'     => ['per_surface_bracket', $brackets([[30,'65.00'],[70,'65.00'],[120,'70.00'],[180,'75.00'],[250,'75.00'],[300,'80.00'],[null,'80.00']])],
            'AMIANTE-LOCATION'  => ['per_surface_bracket', $brackets([[30,'40.00'],[70,'40.00'],[120,'50.00'],[180,'50.00'],[250,'60.00'],[300,'60.00'],[null,'70.00']])],
            'AMIANTE-DTA'       => ['per_surface_bracket', $brackets([[30,'80.00'],[60,'90.00'],[100,'110.00'],[200,'135.00'],[400,'145.00'],[800,'160.00'],[null,'170.00']])],
            'ELECTRICITE'       => ['per_surface_bracket', $brackets([[30,'30.00'],[70,'40.00'],[120,'50.00'],[180,'55.00'],[250,'60.00'],[300,'60.00'],[null,'70.00']])],
            'GAZ'               => ['per_surface_bracket', $brackets([[30,'50.00'],[70,'40.00'],[120,'40.00'],[180,'40.00'],[250,'50.00'],[300,'60.00'],[null,'50.00']])],
            'TERMITES'          => ['per_surface_bracket', $brackets([[30,'30.00'],[70,'40.00'],[120,'40.00'],[180,'40.00'],[250,'50.00'],[300,'55.00'],[null,'55.00']])],
            'ERP'               => ['flat',                $flat('15.00')],
            'LOI-CARREZ'        => ['per_surface_bracket', $brackets([[30,'75.00'],[70,'80.00'],[120,'95.00'],[180,'85.00'],[250,'90.00'],[300,'95.00'],[null,'135.00']])],
            'LOI-BOUTIN'        => ['per_surface_bracket', $brackets([[30,'65.00'],[70,'75.00'],[120,'90.00'],[180,'105.00'],[250,'135.00'],[300,'180.00'],[null,'200.00']])],
            'MERULE'            => ['per_surface_bracket', $brackets([[30,'60.00'],[70,'60.00'],[120,'70.00'],[180,'80.00'],[250,'100.00'],[300,'150.00'],[null,'250.00']])],
            'ETAT-PARASITAIRE'  => ['per_surface_bracket', $brackets([[30,'60.00'],[70,'60.00'],[120,'70.00'],[180,'80.00'],[250,'100.00'],[300,'150.00'],[null,'300.00']])],
            'ASSAINISSEMENT'    => ['per_surface_bracket', $brackets([[250,'250.00'],[null,'300.00']])],
            'AUDIT-ENERGETIQUE' => ['flat',                $flat('600.00')],
            'DTG'               => ['flat',                $flat('900.00')],
            'PPT'               => ['flat',                $flat('1250.00')],
        ];

        // ----------------------------------------------------------------
        // Insert
        // ----------------------------------------------------------------
        $fixedIds = [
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

        $diagnosticIds = [];

        foreach ($catalog as [$ref, $name, $desc, $category, $duration]) {
            $id = $fixedIds[$ref] ?? (new Ulid())->toRfc4122();
            $diagnosticIds[$ref] = $id;

            $this->addSql(
                'INSERT INTO diagnostic (id, reference, name, description, category, active, duration_minutes, eligibility_metadata, created_at, updated_at) VALUES (:id, :ref, :name, :desc, :category, true, :duration, :meta, :now, :now)',
                [
                    'id'       => $id,
                    'ref'      => $ref,
                    'name'     => $name,
                    'desc'     => $desc,
                    'category' => $category,
                    'duration' => $duration,
                    'meta'     => '{}',
                    'now'      => $now,
                ],
            );
        }

        foreach ($pricing as $ref => [$calcType, $params]) {
            $diagnosticId = $diagnosticIds[$ref] ?? null;
            if (null === $diagnosticId) {
                continue;
            }

            $ruleId = (new Ulid())->toRfc4122();

            $this->addSql(
                'INSERT INTO pricing_rule (id, version, diagnostic_id, conditions, calculation_type, parameters, effective_from, effective_to, active) VALUES (:id, :version, :diagId, :conditions, :calcType, :params, :from, NULL, true)',
                [
                    'id'         => $ruleId,
                    'version'    => 'v1.0',
                    'diagId'     => $diagnosticId,
                    'conditions' => '{}',
                    'calcType'   => $calcType,
                    'params'     => $params,
                    'from'       => $now,
                ],
            );
        }
    }

    public function down(Schema $schema): void
    {
        $refs = ['DPE','PLOMB-CREP','AMIANTE-VENTE','AMIANTE-LOCATION','AMIANTE-DTA','ELECTRICITE','GAZ','TERMITES','ERP','LOI-CARREZ','LOI-BOUTIN','MERULE','ETAT-PARASITAIRE','ASSAINISSEMENT','AUDIT-ENERGETIQUE','DTG','PPT'];
        $placeholders = implode(',', array_fill(0, count($refs), '?'));

        $this->addSql(
            "DELETE FROM pricing_rule WHERE diagnostic_id IN (SELECT id FROM diagnostic WHERE reference IN ($placeholders))",
            $refs,
        );
        $this->addSql(
            "DELETE FROM diagnostic WHERE reference IN ($placeholders)",
            $refs,
        );
    }
}
