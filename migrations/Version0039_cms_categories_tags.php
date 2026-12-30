<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0039_cms_categories_tags extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create article_category, article_tag_entity, article_tag (pivot), article_revision tables.';
    }

    public function up(Schema $schema): void
    {
        // Catégories hiérarchiques
        $this->addSql(<<<'SQL'
            CREATE TABLE IF NOT EXISTS article_category (
                id UUID NOT NULL,
                parent_id UUID DEFAULT NULL,
                name VARCHAR(120) NOT NULL,
                slug VARCHAR(160) NOT NULL,
                description TEXT DEFAULT NULL,
                position INT NOT NULL DEFAULT 0,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX IF NOT EXISTS article_category_slug_uniq ON article_category (slug)');
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_article_category_parent ON article_category (parent_id)');
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_article_category_position ON article_category (position)');
        $this->addSql('ALTER TABLE article_category ADD CONSTRAINT fk_article_category_parent FOREIGN KEY (parent_id) REFERENCES article_category (id) ON DELETE SET NULL NOT VALID');

        // Tags
        $this->addSql(<<<'SQL'
            CREATE TABLE IF NOT EXISTS article_tag_entity (
                id UUID NOT NULL,
                name VARCHAR(100) NOT NULL,
                slug VARCHAR(120) NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX IF NOT EXISTS article_tag_slug_uniq ON article_tag_entity (slug)');

        // Pivot article ↔ tag
        $this->addSql(<<<'SQL'
            CREATE TABLE IF NOT EXISTS article_tag (
                article_id UUID NOT NULL,
                tag_id UUID NOT NULL,
                PRIMARY KEY(article_id, tag_id)
            )
        SQL);
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_article_tag_article ON article_tag (article_id)');
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_article_tag_tag ON article_tag (tag_id)');
        $this->addSql('ALTER TABLE article_tag ADD CONSTRAINT fk_article_tag_article FOREIGN KEY (article_id) REFERENCES article (id) ON DELETE CASCADE NOT VALID');
        $this->addSql('ALTER TABLE article_tag ADD CONSTRAINT fk_article_tag_tag FOREIGN KEY (tag_id) REFERENCES article_tag_entity (id) ON DELETE CASCADE NOT VALID');

        // FK catégorie sur article
        $this->addSql('ALTER TABLE article ADD COLUMN IF NOT EXISTS category_id UUID DEFAULT NULL');
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_article_category ON article (category_id)');
        $this->addSql('ALTER TABLE article ADD CONSTRAINT fk_article_category FOREIGN KEY (category_id) REFERENCES article_category (id) ON DELETE SET NULL NOT VALID');

        // Révisions / historique
        $this->addSql(<<<'SQL'
            CREATE TABLE IF NOT EXISTS article_revision (
                id UUID NOT NULL,
                article_id UUID NOT NULL,
                title VARCHAR(255) NOT NULL,
                body_format VARCHAR(20) NOT NULL DEFAULT 'markdown',
                body TEXT DEFAULT NULL,
                body_blocks JSON NOT NULL DEFAULT '[]',
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                created_by VARCHAR(255) DEFAULT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_article_revision_article ON article_revision (article_id)');
        $this->addSql('CREATE INDEX IF NOT EXISTS idx_article_revision_created_at ON article_revision (created_at DESC)');
        $this->addSql('ALTER TABLE article_revision ADD CONSTRAINT fk_article_revision_article FOREIGN KEY (article_id) REFERENCES article (id) ON DELETE CASCADE NOT VALID');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE article DROP CONSTRAINT IF EXISTS fk_article_category');
        $this->addSql('ALTER TABLE article DROP COLUMN IF EXISTS category_id');
        $this->addSql('DROP TABLE IF EXISTS article_revision');
        $this->addSql('DROP TABLE IF EXISTS article_tag');
        $this->addSql('DROP TABLE IF EXISTS article_tag_entity');
        $this->addSql('DROP TABLE IF EXISTS article_category');
    }
}
