<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0014_appointment_drop_fk extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Drop FK appointment_proposal → appointment_request: proposal uses a raw ULID reference, no ORM relation.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE appointment_proposal DROP CONSTRAINT fk_proposal_request');
    }

    public function down(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            ALTER TABLE appointment_proposal
                ADD CONSTRAINT fk_proposal_request
                FOREIGN KEY (appointment_request_id) REFERENCES appointment_request (id)
                ON DELETE CASCADE
                NOT DEFERRABLE INITIALLY IMMEDIATE
        SQL);
    }
}
