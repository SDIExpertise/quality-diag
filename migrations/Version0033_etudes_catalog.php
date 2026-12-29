<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Ajoute les trois études absentes du catalogue :
 * DPE collectif / immeuble, DPE tertiaire, Éco Énergie Tertiaire.
 * Ces prestations sont sur devis (pas de pricing_rule standard).
 */
final class Version0033_etudes_catalog extends AbstractMigration
{
    private const NOW = '2026-12-29 00:00:00';

    private const ETUDES = [
        [
            'id'       => '01a2c217-22f8-58dd-9878-bee8af75f0cd',
            'ref'      => 'DPE-COLLECTIF',
            'name'     => 'DPE collectif / immeuble',
            'desc'     => "Le DPE collectif (ou DPE d'immeuble) évalue la performance énergétique de l'ensemble d'un immeuble en copropriété. Obligatoire pour les copropriétés de plus de 200 lots depuis le 1er janvier 2024, il sera progressivement étendu aux immeubles de plus de 50 lots puis de plus de 200 lots. Il sert de base au plan de rénovation énergétique et à l'information des copropriétaires.",
            'category' => 'dpe',
            'duration' => 240,
        ],
        [
            'id'       => '01a2c217-22f8-58dd-9878-bee8af75f0ce',
            'ref'      => 'DPE-TERTIAIRE',
            'name'     => 'DPE tertiaire',
            'desc'     => "Le DPE tertiaire évalue la performance énergétique des bâtiments à usage tertiaire (bureaux, commerces, hôtels…). Il classe le bâtiment de A à G sur la base des consommations d'énergie et des émissions de gaz à effet de serre. Il est requis lors de la vente ou de la location de surfaces tertiaires et s'inscrit dans le cadre du décret tertiaire.",
            'category' => 'dpe',
            'duration' => 180,
        ],
        [
            'id'       => '01a2c217-22f8-58dd-9878-bee8af75f0cf',
            'ref'      => 'ECO-ENERGIE-TERTIAIRE',
            'name'     => 'Éco Énergie Tertiaire (décret tertiaire)',
            'desc'     => "Le décret tertiaire (Éco Énergie Tertiaire) impose aux bâtiments ou parties de bâtiments à usage tertiaire de plus de 1 000 m² une réduction progressive des consommations d'énergie : −40 % en 2030, −50 % en 2040, −60 % en 2050 par rapport à une année de référence. Cette étude accompagne les propriétaires et gestionnaires dans l'établissement du bilan de consommation et du plan d'actions réglementaire.",
            'category' => 'autre',
            'duration' => 300,
        ],
    ];

    public function getDescription(): string
    {
        return 'Ajoute DPE collectif, DPE tertiaire et Éco Énergie Tertiaire au catalogue études (sur devis, sans pricing_rule).';
    }

    public function up(Schema $schema): void
    {
        foreach (self::ETUDES as $e) {
            $this->addSql(
                'INSERT INTO diagnostic (id, reference, name, description, category, active, duration_minutes, eligibility_metadata, created_at, updated_at) VALUES (:id, :ref, :name, :desc, :category, true, :duration, :meta, :now, :now)',
                [
                    'id'       => $e['id'],
                    'ref'      => $e['ref'],
                    'name'     => $e['name'],
                    'desc'     => $e['desc'],
                    'category' => $e['category'],
                    'duration' => $e['duration'],
                    'meta'     => '{}',
                    'now'      => self::NOW,
                ],
            );
        }
    }

    public function down(Schema $schema): void
    {
        foreach (self::ETUDES as $e) {
            $this->addSql('DELETE FROM diagnostic WHERE id = :id', ['id' => $e['id']]);
        }
    }
}
