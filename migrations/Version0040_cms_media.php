<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0040_cms_media extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create cms_media table — médiathèque centralisée (Module 4).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE IF NOT EXISTS cms_media (
                id UUID NOT NULL,
                filename VARCHAR(190) NOT NULL,
                original_name VARCHAR(255) NOT NULL,
                mime_type VARCHAR(100) NOT NULL,
                extension VARCHAR(10) NOT NULL,
                size_bytes INT NOT NULL,
                width INT DEFAULT NULL,
                height INT DEFAULT NULL,
                alt_text VARCHAR(500) DEFAULT NULL,
                caption TEXT DEFAULT NULL,
                credit VARCHAR(255) DEFAULT NULL,
                uploaded_by VARCHAR(255) DEFAULT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX IF NOT EXISTS cms_media_filename_uniq ON cms_media (filename)');
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_cms_media_mime ON cms_media (mime_type)');
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_cms_media_created_at ON cms_media (created_at DESC)');
        $this->addSql("COMMENT ON COLUMN cms_media.id IS '(DC2Type:ulid)'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE IF EXISTS cms_media');
    }
}
