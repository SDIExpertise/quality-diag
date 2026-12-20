<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0012_project_drop_fk extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Drop FK project→property: property_id is a raw ULID reference, no ORM relation.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE project DROP CONSTRAINT fk_project_property');
        $this->addSql('DROP INDEX IF EXISTS idx_2fb3d0ee549213ec');
    }

    public function down(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            ALTER TABLE project
                ADD CONSTRAINT fk_project_property
                FOREIGN KEY (property_id) REFERENCES property (id)
                ON DELETE SET NULL
                NOT DEFERRABLE INITIALLY IMMEDIATE
        SQL);
    }
}
