<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;
use Symfony\Component\Uid\Ulid;

/**
 * Module Qualification — table qualification_rule + seed des 17 règles réglementaires.
 * Conditions DSL : project_types, property_types, construction_year_before,
 *                  construction_year_from, surface_min, surface_max, department_codes.
 */
final class Version0020_qualification_rule extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Qualification module: qualification_rule table + seed 17 règles (PRD §6, §15.6).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE qualification_rule (
                id UUID NOT NULL,
                version VARCHAR(32) NOT NULL,
                name VARCHAR(180) NOT NULL,
                description TEXT DEFAULT NULL,
                diagnostic_reference VARCHAR(64) NOT NULL,
                conditions JSON NOT NULL,
                result JSON NOT NULL,
                priority INT NOT NULL DEFAULT 10,
                effective_from DATE NOT NULL,
                effective_to DATE DEFAULT NULL,
                active BOOLEAN NOT NULL DEFAULT TRUE,
                source_reference VARCHAR(128) DEFAULT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);

        $this->addSql('CREATE INDEX qualif_rule_diagnostic_active_idx ON qualification_rule (diagnostic_reference, active)');
        $this->addSql('CREATE INDEX qualif_rule_effective_idx ON qualification_rule (effective_from, effective_to)');
        $this->addSql("COMMENT ON COLUMN qualification_rule.id IS '(DC2Type:ulid)'");

        // ── Seed : 17 règles réglementaires (source : PRD §6, réglementation française) ──

        $now        = (new \DateTimeImmutable())->format('Y-m-d H:i:s');
        $effectFrom = '2026-01-01';
        $version    = 'v1.0';

        $applicable = json_encode(['recommendation' => 'applicable'], JSON_THROW_ON_ERROR);
        $potential  = json_encode(['recommendation' => 'potentially_applicable'], JSON_THROW_ON_ERROR);
        $human      = json_encode(['recommendation' => 'needs_human_review'], JSON_THROW_ON_ERROR);

        $noConstraint      = json_encode([], JSON_THROW_ON_ERROR);
        $salePtypes        = json_encode(['project_types' => ['sale']], JSON_THROW_ON_ERROR);
        $rentalPtypes      = json_encode(['project_types' => ['rental']], JSON_THROW_ON_ERROR);
        $saleRentalPtypes  = json_encode(['project_types' => ['sale', 'rental']], JSON_THROW_ON_ERROR);
        $renovPtypes       = json_encode(['project_types' => ['renovation']], JSON_THROW_ON_ERROR);

        $rules = [
            // ── Obligatoires vente + location ─────────────────────────────
            [
                'DPE',
                'Diagnostic de Performance Énergétique — vente/location',
                'Obligatoire pour toute vente ou mise en location.',
                json_encode(['project_types' => ['sale', 'rental']], JSON_THROW_ON_ERROR),
                $applicable,
                1,
                null,
                'CCH art. L.126-26',
            ],
            [
                'PLOMB-CREP',
                'Diagnostic Plomb — avant 1949',
                'Obligatoire pour tout bien dont le permis de construire est antérieur au 1er janvier 1949.',
                json_encode(['project_types' => ['sale', 'rental'], 'construction_year_before' => 1949], JSON_THROW_ON_ERROR),
                $applicable,
                2,
                null,
                'CCH art. L.1334-6',
            ],
            [
                'AMIANTE-VENTE',
                'Diagnostic Amiante Avant Vente — avant 1997',
                'Obligatoire pour toute vente d\'un bien construit avant le 1er juillet 1997.',
                json_encode(['project_types' => ['sale'], 'construction_year_before' => 1997], JSON_THROW_ON_ERROR),
                $applicable,
                3,
                null,
                'CCH art. L.271-4',
            ],
            [
                'AMIANTE-LOCATION',
                'Diagnostic Amiante Avant Location — avant 1997',
                'Obligatoire pour toute location d\'un bien dont le permis de construire est antérieur au 1er juillet 1997.',
                json_encode(['project_types' => ['rental'], 'construction_year_before' => 1997], JSON_THROW_ON_ERROR),
                $applicable,
                4,
                null,
                'CCH art. L.1334-13',
            ],
            [
                'AMIANTE-DTA',
                'Diagnostic Technique Amiante — immeubles avant 1997',
                'Obligatoire pour les immeubles de rapport et locaux professionnels construits avant le 1er juillet 1997.',
                json_encode(['project_types' => ['sale', 'rental'], 'property_types' => ['building', 'commercial'], 'construction_year_before' => 1997], JSON_THROW_ON_ERROR),
                $applicable,
                5,
                null,
                'CCH art. L.1334-14',
            ],
            [
                'ELECTRICITE',
                'Diagnostic Électricité — installation > 15 ans',
                'Obligatoire pour toute vente ou location dont l\'installation électrique a plus de 15 ans.',
                json_encode(['project_types' => ['sale', 'rental'], 'construction_year_before' => 2009], JSON_THROW_ON_ERROR),
                $applicable,
                6,
                null,
                'CCH art. L.134-7',
            ],
            [
                'GAZ',
                'Diagnostic Gaz — installation > 15 ans',
                'Obligatoire pour les logements dotés d\'une installation de gaz de plus de 15 ans.',
                json_encode(['project_types' => ['sale', 'rental'], 'construction_year_before' => 2009], JSON_THROW_ON_ERROR),
                $potential,
                7,
                null,
                'CCH art. L.134-6',
            ],
            [
                'TERMITES',
                'Diagnostic Termites — zones à risque',
                'Obligatoire dans les zones délimitées par arrêté préfectoral.',
                json_encode(['project_types' => ['sale']], JSON_THROW_ON_ERROR),
                $potential,
                8,
                null,
                'CCH art. L.133-6',
            ],
            [
                'ERP',
                'État des Risques et Pollutions',
                'Obligatoire pour toute vente ou location, fourni par le vendeur/bailleur.',
                json_encode(['project_types' => ['sale', 'rental']], JSON_THROW_ON_ERROR),
                $applicable,
                9,
                null,
                'CCH art. L.125-5',
            ],
            [
                'LOI-CARREZ',
                'Diagnostic Loi Carrez — copropriété vente',
                'Obligatoire pour toute vente d\'un lot en copropriété (appartement).',
                json_encode(['project_types' => ['sale'], 'property_types' => ['apartment']], JSON_THROW_ON_ERROR),
                $applicable,
                10,
                null,
                'Loi 96-1107 du 18/12/1996',
            ],
            [
                'LOI-BOUTIN',
                'Diagnostic Loi Boutin — location résidence principale',
                'Obligatoire pour toute location vide à usage de résidence principale.',
                json_encode(['project_types' => ['rental'], 'property_types' => ['apartment']], JSON_THROW_ON_ERROR),
                $applicable,
                11,
                null,
                'Loi 89-462 art. 3-1',
            ],
            [
                'MERULE',
                'Diagnostic Mérule — zones à risque',
                'Obligatoire dans les zones délimitées par arrêté préfectoral.',
                json_encode(['project_types' => ['sale']], JSON_THROW_ON_ERROR),
                $potential,
                12,
                null,
                'CCH art. L.133-6-1',
            ],
            [
                'ETAT-PARASITAIRE',
                'Diagnostic État Parasitaire',
                'Recommandé lors d\'une vente, notamment en présence de bois dans la structure.',
                json_encode(['project_types' => ['sale']], JSON_THROW_ON_ERROR),
                $potential,
                13,
                null,
                null,
            ],
            [
                'ASSAINISSEMENT',
                'Diagnostic Assainissement non collectif',
                'Obligatoire pour tout bien non raccordé au réseau public lors d\'une vente.',
                json_encode(['project_types' => ['sale']], JSON_THROW_ON_ERROR),
                $potential,
                14,
                null,
                'CCH art. L.271-4',
            ],
            [
                'AUDIT-ENERGETIQUE',
                'Audit Énergétique — maisons classées F ou G',
                'Obligatoire depuis le 1er avril 2023 pour la vente de maisons individuelles en classe F ou G.',
                json_encode(['project_types' => ['sale'], 'property_types' => ['house']], JSON_THROW_ON_ERROR),
                $potential,
                15,
                null,
                'D.173-1-1 issu décret 2022-780',
            ],
            [
                'DTG',
                'Diagnostic Technique Global — copropriété',
                'Recommandé ou obligatoire pour certaines copropriétés selon leur taille et ancienneté.',
                json_encode(['project_types' => ['sale'], 'property_types' => ['building']], JSON_THROW_ON_ERROR),
                $applicable,
                16,
                null,
                'CCH art. L.731-1',
            ],
            [
                'PPT',
                'Plan Pluriannuel de Travaux — copropriété > 15 ans',
                'Obligatoire pour les copropriétés de plus de 15 ans.',
                json_encode(['project_types' => ['sale'], 'property_types' => ['building']], JSON_THROW_ON_ERROR),
                $applicable,
                17,
                null,
                'CCH art. L.731-2',
            ],
        ];

        foreach ($rules as [$ref, $name, $desc, $conditions, $result, $priority, $effectiveTo, $sourceRef]) {
            $id = (new Ulid())->toRfc4122();
            $this->addSql(
                'INSERT INTO qualification_rule
                    (id, version, name, description, diagnostic_reference, conditions, result,
                     priority, effective_from, effective_to, active, source_reference, created_at, updated_at)
                 VALUES
                    (:id, :version, :name, :desc, :ref, :conditions, :result,
                     :priority, :from, :to, true, :source, :now, :now)',
                [
                    'id'         => $id,
                    'version'    => $version,
                    'name'       => $name,
                    'desc'       => $desc,
                    'ref'        => $ref,
                    'conditions' => $conditions,
                    'result'     => $result,
                    'priority'   => $priority,
                    'from'       => $effectFrom,
                    'to'         => $effectiveTo,
                    'source'     => $sourceRef,
                    'now'        => $now,
                ],
            );
        }
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE IF EXISTS qualification_rule');
    }
}
