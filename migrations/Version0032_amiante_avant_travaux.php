<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Ajoute le diagnostic Amiante Avant Travaux / Démolition (AMIANTE-AVANT-TRAVAUX).
 * Référencé dans le mega-menu mais absent du catalogue initial (Version0018).
 */
final class Version0032_amiante_avant_travaux extends AbstractMigration
{
    private const DIAG_ID    = '01a2c191-5584-6a2a-ad71-b290148b467a';
    private const RULE_ID    = '01a2c191-6476-24da-2590-b7eae2be14d1';
    private const REFERENCE  = 'AMIANTE-AVANT-TRAVAUX';
    private const NOW        = '2026-12-29 00:00:00';

    public function getDescription(): string
    {
        return 'Ajoute le diagnostic Amiante Avant Travaux / Démolition au catalogue.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(
            'INSERT INTO diagnostic (id, reference, name, description, category, active, duration_minutes, eligibility_metadata, created_at, updated_at) VALUES (:id, :ref, :name, :desc, :category, true, :duration, :meta, :now, :now)',
            [
                'id'       => self::DIAG_ID,
                'ref'      => self::REFERENCE,
                'name'     => 'Diagnostic Amiante Avant Travaux / Démolition',
                'desc'     => "Obligatoire avant tout chantier ou démolition d'un bien construit avant le 1er juillet 1997, ce repérage amiante identifie et localise les matériaux amiantés afin de protéger les artisans et le voisinage. Il doit être réalisé par un diagnostiqueur certifié avec mention. Les modalités sont régies par l'arrêté du 16 juillet 2019.",
                'category' => 'amiante',
                'duration' => 60,
                'meta'     => '{}',
                'now'      => self::NOW,
            ],
        );

        $brackets = '{"brackets":[{"max":30,"amount":"65.00"},{"max":70,"amount":"70.00"},{"max":120,"amount":"75.00"},{"max":180,"amount":"80.00"},{"max":250,"amount":"85.00"},{"max":300,"amount":"90.00"},{"amount":"95.00"}]}';

        $this->addSql(
            'INSERT INTO pricing_rule (id, version, diagnostic_id, conditions, calculation_type, parameters, effective_from, effective_to, active) VALUES (:id, :version, :diagId, :conditions, :calcType, :params, :from, NULL, true)',
            [
                'id'         => self::RULE_ID,
                'version'    => 'v1.0',
                'diagId'     => self::DIAG_ID,
                'conditions' => '{}',
                'calcType'   => 'per_surface_bracket',
                'params'     => $brackets,
                'from'       => self::NOW,
            ],
        );
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DELETE FROM pricing_rule WHERE id = :id', ['id' => self::RULE_ID]);
        $this->addSql('DELETE FROM diagnostic WHERE id = :id', ['id' => self::DIAG_ID]);
    }
}
