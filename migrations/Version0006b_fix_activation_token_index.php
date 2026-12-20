<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0006b_fix_activation_token_index extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Rename activation token FK index to match Doctrine naming convention.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER INDEX idx_activation_token_customer RENAME TO IDX_D7523EBF9395C3F3');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER INDEX IDX_D7523EBF9395C3F3 RENAME TO idx_activation_token_customer');
    }
}
