<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0009_checkout_session extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Checkout module: checkout_session table and cart FK.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE checkout_session (
                id UUID NOT NULL,
                token_hash VARCHAR(64) NOT NULL,
                customer_id UUID DEFAULT NULL,
                project_id UUID DEFAULT NULL,
                property_id UUID DEFAULT NULL,
                current_step VARCHAR(32) NOT NULL,
                state VARCHAR(48) NOT NULL,
                expires_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                pricing_version VARCHAR(64) DEFAULT NULL,
                pricing_stale BOOLEAN NOT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY (id)
            )
        SQL);

        $this->addSql('CREATE UNIQUE INDEX checkout_session_token_hash_uniq ON checkout_session (token_hash)');
        $this->addSql('CREATE INDEX checkout_session_customer_idx ON checkout_session (customer_id)');
        $this->addSql('CREATE INDEX checkout_session_state_idx ON checkout_session (state)');
        $this->addSql('CREATE INDEX checkout_session_expires_at_idx ON checkout_session (expires_at)');

        $this->addSql(<<<'SQL'
            ALTER TABLE checkout_session
            ADD CONSTRAINT fk_checkout_session_customer
            FOREIGN KEY (customer_id) REFERENCES customer (id)
            ON DELETE SET NULL NOT DEFERRABLE INITIALLY IMMEDIATE
        SQL);

        $this->addSql(<<<'SQL'
            ALTER TABLE cart
            ADD CONSTRAINT fk_cart_checkout_session
            FOREIGN KEY (checkout_session_id) REFERENCES checkout_session (id)
            ON DELETE SET NULL NOT DEFERRABLE INITIALLY IMMEDIATE
        SQL);
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE cart DROP CONSTRAINT fk_cart_checkout_session');
        $this->addSql('ALTER TABLE checkout_session DROP CONSTRAINT fk_checkout_session_customer');
        $this->addSql('DROP TABLE checkout_session');
    }
}
