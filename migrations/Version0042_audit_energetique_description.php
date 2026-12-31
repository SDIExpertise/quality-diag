<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Corrige la description de l'Audit Énergétique : obligation étendue aux notes E depuis 2025.
 */
final class Version0042_audit_energetique_description extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Audit Énergétique : description mise à jour (E, F ou G)';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(
            "UPDATE diagnostic SET description = :desc, updated_at = NOW() WHERE reference = 'AUDIT-ENERGETIQUE'",
            ['desc' => "L'audit énergétique accompagne les propriétaires de maisons individuelles classées E, F ou G dans leur projet de rénovation, en proposant un parcours de travaux chiffré."],
        );
    }

    public function down(Schema $schema): void
    {
        $this->addSql(
            "UPDATE diagnostic SET description = :desc, updated_at = NOW() WHERE reference = 'AUDIT-ENERGETIQUE'",
            ['desc' => "L'audit énergétique accompagne les propriétaires de maisons individuelles classées F ou G dans leur projet de rénovation, en proposant un parcours de travaux chiffré."],
        );
    }
}
