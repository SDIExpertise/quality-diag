<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Table `quote` — devis téléchargés / envoyés par e-mail depuis la pop-up de l'étape 2 (suivi BO).
 */
final class Version0025_quote extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Quote module: quote table for downloaded/emailed quotes in backoffice.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE quote (
                id UUID NOT NULL,
                reference VARCHAR(32) NOT NULL,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100) NOT NULL,
                email VARCHAR(180) NOT NULL,
                phone VARCHAR(32) DEFAULT NULL,
                postal_address VARCHAR(255) NOT NULL,
                consent_given BOOLEAN NOT NULL,
                project_type VARCHAR(32) NOT NULL,
                property_type VARCHAR(32) NOT NULL,
                surface INT DEFAULT NULL,
                construction_year INT DEFAULT NULL,
                property_address VARCHAR(255) NOT NULL,
                package_name VARCHAR(160) DEFAULT NULL,
                items JSON NOT NULL,
                promo_code VARCHAR(48) DEFAULT NULL,
                subtotal_ttc VARCHAR(16) NOT NULL,
                discount_ttc VARCHAR(16) NOT NULL,
                total_ttc VARCHAR(16) NOT NULL,
                delivery_channel VARCHAR(16) NOT NULL,
                status VARCHAR(16) NOT NULL,
                notes TEXT DEFAULT NULL,
                checkout_session_id UUID DEFAULT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX quote_reference_uniq ON quote (reference)');
        $this->addSql('CREATE INDEX quote_status_idx ON quote (status)');
        $this->addSql('CREATE INDEX quote_created_at_idx ON quote (created_at)');
        $this->addSql('CREATE INDEX quote_email_idx ON quote (email)');
        $this->addSql("COMMENT ON COLUMN quote.id IS '(DC2Type:ulid)'");
        $this->addSql("COMMENT ON COLUMN quote.checkout_session_id IS '(DC2Type:ulid)'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE quote');
    }
}
