<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0008_cart extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Cart module: cart + cart_item tables.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE cart (id UUID NOT NULL, checkout_session_id UUID DEFAULT NULL, currency VARCHAR(3) NOT NULL, subtotal VARCHAR(32) NOT NULL, discount VARCHAR(32) NOT NULL, tax VARCHAR(32) NOT NULL, total VARCHAR(32) NOT NULL, pricing_status VARCHAR(32) NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE INDEX cart_checkout_session_idx ON cart (checkout_session_id)');

        $this->addSql('CREATE TABLE cart_item (id UUID NOT NULL, cart_id UUID NOT NULL, diagnostic_id UUID NOT NULL, source_type VARCHAR(16) NOT NULL, package_id UUID DEFAULT NULL, label VARCHAR(180) NOT NULL, quantity INT NOT NULL, currency VARCHAR(3) NOT NULL, unit_price VARCHAR(32) NOT NULL, discount VARCHAR(32) NOT NULL, total VARCHAR(32) NOT NULL, PRIMARY KEY (id))');
        $this->addSql('CREATE INDEX cart_item_cart_idx ON cart_item (cart_id)');
        $this->addSql('CREATE INDEX cart_item_diagnostic_idx ON cart_item (cart_id, diagnostic_id)');
        $this->addSql('ALTER TABLE cart_item ADD CONSTRAINT fk_cart_item_cart FOREIGN KEY (cart_id) REFERENCES cart (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE cart_item DROP CONSTRAINT fk_cart_item_cart');
        $this->addSql('DROP TABLE cart_item');
        $this->addSql('DROP TABLE cart');
    }
}
