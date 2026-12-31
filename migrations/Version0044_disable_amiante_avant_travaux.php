<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Désactive la fiche AMIANTE-AVANT-TRAVAUX (remplacée par AMIANTE-RAT dans le menu Travaux).
 */
final class Version0044_disable_amiante_avant_travaux extends AbstractMigration
{
    private const DIAG_ID = '01a2c191-5584-6a2a-ad71-b290148b467a';

    public function getDescription(): string
    {
        return 'Désactive AMIANTE-AVANT-TRAVAUX (remplacé par AMIANTE-RAT dans le menu Travaux).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(
            'UPDATE diagnostic SET active = false, updated_at = NOW() WHERE id = :id',
            ['id' => self::DIAG_ID],
        );
    }

    public function down(Schema $schema): void
    {
        $this->addSql(
            'UPDATE diagnostic SET active = true, updated_at = NOW() WHERE id = :id',
            ['id' => self::DIAG_ID],
        );
    }
}
