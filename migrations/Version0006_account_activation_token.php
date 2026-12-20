<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0006_account_activation_token extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Customer module: account_activation_token table for email verification.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE account_activation_token (
            id UUID NOT NULL,
            customer_id UUID NOT NULL,
            token VARCHAR(64) NOT NULL,
            expires_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
            used_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
            PRIMARY KEY (id)
        )');
        $this->addSql('CREATE UNIQUE INDEX activation_token_uniq ON account_activation_token (token)');
        $this->addSql('CREATE INDEX idx_activation_token_customer ON account_activation_token (customer_id)');
        $this->addSql('ALTER TABLE account_activation_token ADD CONSTRAINT fk_activation_token_customer
            FOREIGN KEY (customer_id) REFERENCES customer (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE account_activation_token DROP CONSTRAINT fk_activation_token_customer');
        $this->addSql('DROP TABLE account_activation_token');
    }
}
