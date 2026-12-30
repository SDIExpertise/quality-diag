<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Acceptation des CGV — preuve horodatée + IP + identifiant de version.
 */
final class Version0036_order_cgv_consent extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Order: add cgv_accepted, cgv_accepted_at, cgv_accepted_ip, cgv_version.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "order" ADD cgv_accepted BOOLEAN DEFAULT FALSE NOT NULL');
        $this->addSql('ALTER TABLE "order" ADD cgv_accepted_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD cgv_accepted_ip VARCHAR(64) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD cgv_version VARCHAR(32) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "order" DROP cgv_accepted');
        $this->addSql('ALTER TABLE "order" DROP cgv_accepted_at');
        $this->addSql('ALTER TABLE "order" DROP cgv_accepted_ip');
        $this->addSql('ALTER TABLE "order" DROP cgv_version');
    }
}
