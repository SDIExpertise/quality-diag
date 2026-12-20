<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0003_diagnostic extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Diagnostic module: diagnostic catalog table.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE diagnostic (id UUID NOT NULL, reference VARCHAR(64) NOT NULL, name VARCHAR(180) NOT NULL, description TEXT NOT NULL, category VARCHAR(32) NOT NULL, active BOOLEAN NOT NULL, duration_minutes INT NOT NULL, eligibility_metadata JSON NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE UNIQUE INDEX diagnostic_reference_uniq ON diagnostic (reference)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE diagnostic');
    }
}
