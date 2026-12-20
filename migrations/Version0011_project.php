<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0011_project extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Project module: project table with optional FK to property.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE project (
                id UUID NOT NULL,
                property_id UUID DEFAULT NULL,
                type VARCHAR(32) NOT NULL,
                additional_information TEXT DEFAULT NULL,
                status VARCHAR(16) NOT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY (id)
            )
        SQL);

        $this->addSql('CREATE INDEX project_type_idx ON project (type)');
        $this->addSql('CREATE INDEX project_status_idx ON project (status)');

        $this->addSql(<<<'SQL'
            ALTER TABLE project
                ADD CONSTRAINT fk_project_property
                FOREIGN KEY (property_id) REFERENCES property (id)
                ON DELETE SET NULL
                NOT DEFERRABLE INITIALLY IMMEDIATE
        SQL);
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE project DROP CONSTRAINT fk_project_property');
        $this->addSql('DROP TABLE project');
    }
}
