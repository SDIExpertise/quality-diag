<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0013_appointment extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Appointment module: appointment, appointment_request, appointment_proposal tables.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE appointment (
                id UUID NOT NULL,
                order_id UUID DEFAULT NULL,
                diagnostician_id UUID DEFAULT NULL,
                start_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                end_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                status VARCHAR(16) NOT NULL,
                hold_expires_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                location TEXT DEFAULT NULL,
                assignment_status VARCHAR(16) NOT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY (id)
            )
        SQL);
        $this->addSql('CREATE INDEX appointment_status_idx ON appointment (status)');

        $this->addSql(<<<'SQL'
            CREATE TABLE appointment_request (
                id UUID NOT NULL,
                order_id UUID DEFAULT NULL,
                customer_id UUID NOT NULL,
                status VARCHAR(24) NOT NULL,
                preferred_slots JSON NOT NULL,
                internal_comment TEXT DEFAULT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY (id)
            )
        SQL);
        $this->addSql('CREATE INDEX appointment_request_status_idx ON appointment_request (status)');
        $this->addSql('CREATE INDEX appointment_request_customer_idx ON appointment_request (customer_id)');

        $this->addSql(<<<'SQL'
            CREATE TABLE appointment_proposal (
                id UUID NOT NULL,
                appointment_request_id UUID NOT NULL,
                proposed_start_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                proposed_end_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                status VARCHAR(16) NOT NULL,
                sent_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                responded_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY (id)
            )
        SQL);
        $this->addSql('CREATE INDEX appointment_proposal_request_idx ON appointment_proposal (appointment_request_id)');

        $this->addSql(<<<'SQL'
            ALTER TABLE appointment_proposal
                ADD CONSTRAINT fk_proposal_request
                FOREIGN KEY (appointment_request_id) REFERENCES appointment_request (id)
                ON DELETE CASCADE
                NOT DEFERRABLE INITIALLY IMMEDIATE
        SQL);
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE appointment_proposal DROP CONSTRAINT fk_proposal_request');
        $this->addSql('DROP TABLE appointment_proposal');
        $this->addSql('DROP TABLE appointment_request');
        $this->addSql('DROP TABLE appointment');
    }
}
