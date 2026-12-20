<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0028_promo_lead extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create promo_lead table for welcome gift scratch-card lead capture and conversion tracking.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE promo_lead (
                id UUID NOT NULL,
                email VARCHAR(180) NOT NULL,
                phone VARCHAR(30) DEFAULT NULL,
                property_type VARCHAR(60) NOT NULL,
                project_type VARCHAR(60) NOT NULL,
                promo_code VARCHAR(40) NOT NULL,
                consent_given BOOLEAN NOT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE INDEX promo_lead_email_idx ON promo_lead (email)');
        $this->addSql('CREATE INDEX promo_lead_created_idx ON promo_lead (created_at)');
        $this->addSql("COMMENT ON COLUMN promo_lead.created_at IS '(DC2Type:datetime_immutable)'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE promo_lead');
    }
}
