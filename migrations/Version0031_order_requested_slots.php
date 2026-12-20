<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0031_order_requested_slots extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add requested_slots, slot_confirmed, assainissement_start_at, assainissement_end_at, customer_note to order table';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "order" ADD requested_slots JSON DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD slot_confirmed BOOLEAN DEFAULT FALSE NOT NULL');
        $this->addSql('ALTER TABLE "order" ADD assainissement_start_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD assainissement_end_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD customer_note TEXT DEFAULT NULL');
        $this->addSql("COMMENT ON COLUMN \"order\".assainissement_start_at IS '(DC2Type:datetime_immutable)'");
        $this->addSql("COMMENT ON COLUMN \"order\".assainissement_end_at IS '(DC2Type:datetime_immutable)'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "order" DROP requested_slots');
        $this->addSql('ALTER TABLE "order" DROP slot_confirmed');
        $this->addSql('ALTER TABLE "order" DROP assainissement_start_at');
        $this->addSql('ALTER TABLE "order" DROP assainissement_end_at');
        $this->addSql('ALTER TABLE "order" DROP customer_note');
    }
}
