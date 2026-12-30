<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0038_cms_article_extend extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Extend article table with CMS fields: status, body_blocks, SEO, OG, editorial metadata.';
    }

    public function up(Schema $schema): void
    {
        // Statut éditorial (remplace progressivement le boolean published)
        $this->addSql("ALTER TABLE article ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'draft'");
        // Synchroniser depuis published existant
        $this->addSql("UPDATE article SET status = CASE WHEN published = true THEN 'published' ELSE 'draft' END");

        // Contenu structuré (éditeur par blocs)
        $this->addSql("ALTER TABLE article ADD COLUMN IF NOT EXISTS body_format VARCHAR(20) NOT NULL DEFAULT 'markdown'");
        $this->addSql("ALTER TABLE article ADD COLUMN IF NOT EXISTS body_blocks JSON NOT NULL DEFAULT '[]'");

        // Publication programmée
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL');

        // Métadonnées éditoriales
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS excerpt TEXT DEFAULT NULL');
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS feature_image_alt VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS reading_time INT NOT NULL DEFAULT 0');
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT FALSE');

        // SEO
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS meta_title VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS meta_description TEXT DEFAULT NULL');
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS canonical_url VARCHAR(500) DEFAULT NULL');
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS noindex BOOLEAN NOT NULL DEFAULT FALSE');

        // Open Graph
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS og_image VARCHAR(500) DEFAULT NULL');
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS og_title VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS og_description TEXT DEFAULT NULL');

        $this->addSql('CREATE INDEX IF NOT EXISTS idx_article_status ON article (status)');
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_article_featured ON article (featured)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX IF EXISTS idx_article_status');
        $this->addSql('DROP INDEX IF EXISTS idx_article_featured');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS status');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS body_format');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS body_blocks');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS scheduled_at');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS excerpt');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS feature_image_alt');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS reading_time');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS featured');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS meta_title');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS meta_description');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS canonical_url');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS noindex');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS og_image');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS og_title');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS og_description');
    }
}
