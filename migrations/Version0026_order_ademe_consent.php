<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Consentement ADEME (DPE / Audit énergétique) — preuve horodatée + IP + canal + token de rattrapage.
 */
final class Version0026_order_ademe_consent extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Order: add ademe_consent, ademe_consent_at, ademe_consent_ip, ademe_consent_channel, ademe_token.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE "order" ADD ademe_consent BOOLEAN DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD ademe_consent_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD ademe_consent_ip VARCHAR(64) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD ademe_consent_channel VARCHAR(24) DEFAULT NULL');
        $this->addSql('ALTER TABLE "order" ADD ademe_token VARCHAR(64) DEFAULT NULL');
        $this->addSql('CREATE UNIQUE INDEX order_ademe_token_uniq ON "order" (ademe_token)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX order_ademe_token_uniq');
        $this->addSql('ALTER TABLE "order" DROP ademe_consent');
        $this->addSql('ALTER TABLE "order" DROP ademe_consent_at');
        $this->addSql('ALTER TABLE "order" DROP ademe_consent_ip');
        $this->addSql('ALTER TABLE "order" DROP ademe_consent_channel');
        $this->addSql('ALTER TABLE "order" DROP ademe_token');
    }
}
