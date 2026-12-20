<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0004_pricing_rule extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Pricing module: pricing_rule table.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE pricing_rule (id UUID NOT NULL, version VARCHAR(32) NOT NULL, diagnostic_id UUID NOT NULL, conditions JSON NOT NULL, calculation_type VARCHAR(32) NOT NULL, parameters JSON NOT NULL, effective_from TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, effective_to TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, active BOOLEAN NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE INDEX pricing_rule_diagnostic_idx ON pricing_rule (diagnostic_id, active)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE pricing_rule');
    }
}
