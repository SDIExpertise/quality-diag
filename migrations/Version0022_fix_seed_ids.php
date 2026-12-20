<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * No-op : la logique de correction des IDs a été fusionnée dans Version0021_package_items_seed
 * afin de garantir l'ordre d'exécution (fix IDs avant l'insertion des items).
 */
final class Version0022_fix_seed_ids extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'No-op: fix IDs désormais intégré dans Version0021_package_items_seed.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('SELECT 1');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('SELECT 1');
    }
}
