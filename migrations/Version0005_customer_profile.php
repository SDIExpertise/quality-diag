<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0005_customer_profile extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Customer module: add profile fields (firstName, lastName, phone, customerType) + organization table.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE customer ADD first_name VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE customer ADD last_name VARCHAR(100) DEFAULT NULL');
        $this->addSql('ALTER TABLE customer ADD phone VARCHAR(30) DEFAULT NULL');
        $this->addSql('ALTER TABLE customer ADD customer_type VARCHAR(20) DEFAULT NULL');

        $this->addSql('CREATE TABLE organization (
            id UUID NOT NULL,
            legal_name VARCHAR(255) NOT NULL,
            registration_number VARCHAR(50) DEFAULT NULL,
            billing_address JSON DEFAULT NULL,
            billing_email VARCHAR(180) DEFAULT NULL,
            phone VARCHAR(30) DEFAULT NULL,
            status VARCHAR(20) NOT NULL,
            created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
            updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
            PRIMARY KEY (id)
        )');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE customer DROP first_name');
        $this->addSql('ALTER TABLE customer DROP last_name');
        $this->addSql('ALTER TABLE customer DROP phone');
        $this->addSql('ALTER TABLE customer DROP customer_type');

        $this->addSql('DROP TABLE organization');
    }
}
