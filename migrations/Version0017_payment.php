<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0017_payment extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Payment module: payment + payment_webhook tables (PRD §15.16-15.17).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE payment (
                id UUID NOT NULL,
                order_id UUID NOT NULL,
                provider VARCHAR(32) NOT NULL,
                provider_reference VARCHAR(128) DEFAULT NULL,
                amount VARCHAR(32) NOT NULL,
                currency VARCHAR(3) NOT NULL,
                status VARCHAR(32) NOT NULL,
                idempotency_key VARCHAR(128) NOT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                paid_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                refunded_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                PRIMARY KEY (id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX payment_idempotency_uniq ON payment (idempotency_key)');
        $this->addSql('CREATE INDEX payment_order_idx ON payment (order_id)');
        $this->addSql('CREATE INDEX payment_provider_ref_idx ON payment (provider, provider_reference)');
        $this->addSql('CREATE INDEX payment_status_idx ON payment (status)');

        $this->addSql(<<<'SQL'
            CREATE TABLE payment_webhook (
                id UUID NOT NULL,
                provider VARCHAR(32) NOT NULL,
                event_id VARCHAR(191) NOT NULL,
                payload_reference TEXT NOT NULL,
                received_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                processed_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                status VARCHAR(32) NOT NULL,
                PRIMARY KEY (id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX payment_webhook_event_uniq ON payment_webhook (provider, event_id)');
        $this->addSql('CREATE INDEX payment_webhook_status_idx ON payment_webhook (status)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE payment_webhook');
        $this->addSql('DROP TABLE payment');
    }
}
