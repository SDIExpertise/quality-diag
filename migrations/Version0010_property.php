<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0010_property extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Property module: property table.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE property (
                id UUID NOT NULL,
                customer_id UUID DEFAULT NULL,
                address_street VARCHAR(255) NOT NULL,
                address_postal_code VARCHAR(10) NOT NULL,
                address_city VARCHAR(100) NOT NULL,
                address_country VARCHAR(100) NOT NULL,
                address_complement VARCHAR(100) DEFAULT NULL,
                type VARCHAR(32) NOT NULL,
                surface INT DEFAULT NULL,
                construction_year SMALLINT DEFAULT NULL,
                floor SMALLINT DEFAULT NULL,
                room_count SMALLINT DEFAULT NULL,
                level_count SMALLINT DEFAULT NULL,
                characteristics JSON NOT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY (id)
            )
        SQL);

        $this->addSql('CREATE INDEX property_customer_idx ON property (customer_id)');
        $this->addSql('CREATE INDEX property_type_idx ON property (type)');

        $this->addSql(<<<'SQL'
            ALTER TABLE property
                ADD CONSTRAINT fk_property_customer
                FOREIGN KEY (customer_id) REFERENCES customer (id)
                ON DELETE SET NULL
                NOT DEFERRABLE INITIALLY IMMEDIATE
        SQL);
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE property DROP CONSTRAINT fk_property_customer');
        $this->addSql('DROP TABLE property');
    }
}
