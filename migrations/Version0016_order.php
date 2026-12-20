<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0016_order extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Order module: order + order_item tables (PRD §15.14-15.15).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE "order" (
                id UUID NOT NULL,
                reference VARCHAR(32) NOT NULL,
                customer_id UUID DEFAULT NULL,
                project_id UUID NOT NULL,
                property_id UUID NOT NULL,
                appointment_id UUID DEFAULT NULL,
                currency VARCHAR(3) NOT NULL,
                subtotal VARCHAR(32) NOT NULL,
                discount VARCHAR(32) NOT NULL,
                tax VARCHAR(32) NOT NULL,
                total VARCHAR(32) NOT NULL,
                pricing_snapshot JSON NOT NULL,
                status VARCHAR(32) NOT NULL,
                payment_status VARCHAR(32) NOT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                confirmed_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL,
                PRIMARY KEY (id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX order_reference_uniq ON "order" (reference)');
        $this->addSql('CREATE INDEX order_customer_idx ON "order" (customer_id)');
        $this->addSql('CREATE INDEX order_project_idx ON "order" (project_id)');
        $this->addSql('CREATE INDEX order_property_idx ON "order" (property_id)');
        $this->addSql('CREATE INDEX order_appointment_idx ON "order" (appointment_id)');
        $this->addSql('CREATE INDEX order_status_idx ON "order" (status)');
        $this->addSql('CREATE INDEX order_payment_status_idx ON "order" (payment_status)');

        $this->addSql(<<<'SQL'
            ALTER TABLE "order"
                ADD CONSTRAINT fk_order_customer
                FOREIGN KEY (customer_id) REFERENCES customer (id)
                ON DELETE SET NULL
                NOT DEFERRABLE INITIALLY IMMEDIATE
        SQL);

        $this->addSql(<<<'SQL'
            CREATE TABLE order_item (
                id UUID NOT NULL,
                order_id UUID NOT NULL,
                diagnostic_id UUID NOT NULL,
                source_type VARCHAR(16) NOT NULL,
                package_id UUID DEFAULT NULL,
                reference VARCHAR(32) NOT NULL,
                label VARCHAR(180) NOT NULL,
                quantity INT NOT NULL,
                currency VARCHAR(3) NOT NULL,
                unit_price VARCHAR(32) NOT NULL,
                discount VARCHAR(32) NOT NULL,
                vat_amount VARCHAR(32) NOT NULL,
                total VARCHAR(32) NOT NULL,
                conditions JSON DEFAULT NULL,
                PRIMARY KEY (id)
            )
        SQL);
        $this->addSql('CREATE INDEX order_item_order_idx ON order_item (order_id)');

        $this->addSql(<<<'SQL'
            ALTER TABLE order_item
                ADD CONSTRAINT fk_order_item_order
                FOREIGN KEY (order_id) REFERENCES "order" (id)
                ON DELETE CASCADE
                NOT DEFERRABLE INITIALLY IMMEDIATE
        SQL);
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE order_item DROP CONSTRAINT fk_order_item_order');
        $this->addSql('DROP TABLE order_item');
        $this->addSql('ALTER TABLE "order" DROP CONSTRAINT fk_order_customer');
        $this->addSql('DROP TABLE "order"');
    }
}
