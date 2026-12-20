<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0015_checkout_session_held_appointment extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add held_appointment_id to checkout_session: tracks the appointment slot held by the session during the booking step (PRD §8.3).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE checkout_session ADD COLUMN held_appointment_id UUID NULL');
        $this->addSql('CREATE INDEX checkout_session_held_idx ON checkout_session (held_appointment_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX checkout_session_held_idx');
        $this->addSql('ALTER TABLE checkout_session DROP COLUMN held_appointment_id');
    }
}
