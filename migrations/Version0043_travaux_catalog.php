<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Ajoute les 6 prestations Travaux / Rénovation au catalogue.
 * Ces prestations sont sur devis (pas de pricing_rule standard).
 */
final class Version0043_travaux_catalog extends AbstractMigration
{
    private const NOW = '2026-12-31 00:00:00';

    private const TRAVAUX = [
        [
            'id'       => '01b4f311-0001-7000-a000-000000000001',
            'ref'      => 'PEMD',
            'name'     => 'PEMD (Projet de retrait / confinement)',
            'desc'     => "Le PEMD (Projet de retrait/confinement d'encapsulage de Matériaux et Déchets amiantés) est un document technique obligatoire avant tout chantier de retrait ou de confinement de matériaux contenant de l'amiante. Il définit les méthodes d'intervention, les protections collectives et individuelles, et le plan de décontamination.",
            'category' => 'autre',
            'duration' => 240,
        ],
        [
            'id'       => '01b4f311-0001-7000-a000-000000000002',
            'ref'      => 'AMIANTE-RAT',
            'name'     => 'Repérage Amiante Avant Travaux (RAT)',
            'desc'     => "Le repérage amiante avant travaux (RAT) est obligatoire avant tout chantier de rénovation, de démolition ou d'entretien susceptible d'affecter des matériaux amiantés. Il identifie et localise tous les matériaux et produits contenant de l'amiante afin de protéger les travailleurs et de planifier les opérations de désamiantage.",
            'category' => 'amiante',
            'duration' => 180,
        ],
        [
            'id'       => '01b4f311-0001-7000-a000-000000000003',
            'ref'      => 'HAP',
            'name'     => 'Diagnostic HAP (Hydrocarbures Aromatiques Polycycliques)',
            'desc'     => "Le diagnostic HAP détecte la présence d'hydrocarbures aromatiques polycycliques dans les enrobés bitumineux des chaussées, parkings et cours. Obligatoire avant tout chantier de déconstruction ou de réfection de revêtements routiers, il permet de classer les matériaux et de planifier leur élimination en filière adaptée.",
            'category' => 'autre',
            'duration' => 180,
        ],
        [
            'id'       => '01b4f311-0001-7000-a000-000000000004',
            'ref'      => 'EMPOUSSIEREMENT-AMIANTE',
            'name'     => "Mesures d'empoussièrement amiante",
            'desc'     => "Les mesures d'empoussièrement amiante évaluent la concentration de fibres d'amiante dans l'air lors d'un chantier de retrait ou de confinement. Réalisées par un organisme accrédité COFRAC, elles permettent de vérifier l'efficacité des dispositifs de confinement et de valider la restitution des locaux après travaux.",
            'category' => 'amiante',
            'duration' => 120,
        ],
        [
            'id'       => '01b4f311-0001-7000-a000-000000000005',
            'ref'      => 'TERMITES-TRAVAUX',
            'name'     => 'Diagnostic Termites Avant Travaux / Démolition',
            'desc'     => "Le diagnostic termites avant travaux ou démolition est requis dans les zones définies par arrêté préfectoral avant tout chantier de rénovation ou de destruction. Il détecte la présence de termites et autres insectes xylophages dans les structures bois afin de planifier les traitements curatifs nécessaires avant le démarrage du chantier.",
            'category' => 'autre',
            'duration' => 60,
        ],
        [
            'id'       => '01b4f311-0001-7000-a000-000000000006',
            'ref'      => 'PLOMB-TRAVAUX',
            'name'     => 'Diagnostic Plomb Avant Travaux / Démolition',
            'desc'     => "Le diagnostic plomb avant travaux (ou avant démolition) repère la présence de plomb dans les revêtements (peintures, enduits) des bâtiments construits avant 1949. Obligatoire avant tout chantier susceptible de libérer des poussières de plomb, il détermine les mesures de protection à mettre en œuvre pour les travailleurs et les occupants.",
            'category' => 'plomb',
            'duration' => 120,
        ],
    ];

    public function getDescription(): string
    {
        return 'Ajoute les 6 prestations Travaux/Rénovation au catalogue (PEMD, RAT, HAP, empoussièrement, termites travaux, plomb travaux).';
    }

    public function up(Schema $schema): void
    {
        foreach (self::TRAVAUX as $t) {
            $this->addSql(
                'INSERT INTO diagnostic (id, reference, name, description, category, active, duration_minutes, eligibility_metadata, created_at, updated_at) VALUES (:id, :ref, :name, :desc, :category, true, :duration, :meta, :now, :now)',
                [
                    'id'       => $t['id'],
                    'ref'      => $t['ref'],
                    'name'     => $t['name'],
                    'desc'     => $t['desc'],
                    'category' => $t['category'],
                    'duration' => $t['duration'],
                    'meta'     => '{}',
                    'now'      => self::NOW,
                ],
            );
        }
    }

    public function down(Schema $schema): void
    {
        foreach (self::TRAVAUX as $t) {
            $this->addSql('DELETE FROM diagnostic WHERE id = :id', ['id' => $t['id']]);
        }
    }
}
