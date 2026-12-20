<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Codes promo e-commerce (remise pourcentage ou montant fixe TTC).
 */
final class Version0024_promo_code extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Pricing module: promo_code table + seed BIENVENUE10 & PROMO20.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE promo_code (
                id UUID NOT NULL,
                code VARCHAR(48) NOT NULL,
                label VARCHAR(160) NOT NULL,
                discount_type VARCHAR(16) NOT NULL,
                discount_value VARCHAR(16) NOT NULL,
                min_order_ttc VARCHAR(16) DEFAULT NULL,
                max_uses INT DEFAULT NULL,
                used_count INT NOT NULL DEFAULT 0,
                valid_from TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                valid_until TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX promo_code_uniq ON promo_code (code)');
        $this->addSql("COMMENT ON COLUMN promo_code.id IS '(DC2Type:ulid)'");

        $this->addSql(<<<'SQL'
            INSERT INTO promo_code (id, code, label, discount_type, discount_value, min_order_ttc, max_uses, used_count, active, created_at)
            VALUES
                ('01a28faa-2219-0e69-bc71-e8a70f5e9001', 'BIENVENUE10', 'Offre de bienvenue (-10 %)', 'percent', '10', NULL, NULL, 0, TRUE, NOW()),
                ('01a28faa-2219-0e69-bc71-e8a70f5e9002', 'PROMO20', 'Remise immédiate (-20 €)', 'fixed', '20.00', '100.00', NULL, 0, TRUE, NOW())
            ON CONFLICT (code) DO NOTHING
        SQL);
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE promo_code');
    }
}
