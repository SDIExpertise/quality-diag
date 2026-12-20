<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0007_diagnostic_package extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Package module: diagnostic_package + diagnostic_package_item tables.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE diagnostic_package (id UUID NOT NULL, name VARCHAR(180) NOT NULL, description TEXT NOT NULL, project_type VARCHAR(32) NOT NULL, pricing_mode VARCHAR(32) NOT NULL, fixed_price_amount VARCHAR(32) DEFAULT NULL, fixed_price_currency VARCHAR(3) DEFAULT NULL, discount_rules JSON NOT NULL, conditions JSON NOT NULL, priority INT NOT NULL, active BOOLEAN NOT NULL, valid_from TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, valid_to TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE INDEX diagnostic_package_eligibility_idx ON diagnostic_package (project_type, active, priority)');

        $this->addSql('CREATE TABLE diagnostic_package_item (id UUID NOT NULL, package_id UUID NOT NULL, diagnostic_id UUID NOT NULL, quantity INT NOT NULL, optional BOOLEAN NOT NULL, conditions JSON NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE INDEX diagnostic_package_item_package_idx ON diagnostic_package_item (package_id)');
        $this->addSql('ALTER TABLE diagnostic_package_item ADD CONSTRAINT fk_diag_pkg_item_package FOREIGN KEY (package_id) REFERENCES diagnostic_package (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE diagnostic_package_item DROP CONSTRAINT fk_diag_pkg_item_package');
        $this->addSql('DROP TABLE diagnostic_package_item');
        $this->addSql('DROP TABLE diagnostic_package');
    }
}
