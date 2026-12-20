<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Module Content — articles, pages éditoriales, communes d'intervention, avis clients.
 * Les données sont importées depuis l'ancien site via `app:legacy:import`.
 */
final class Version0023_content extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Content module: article, content_page, commune, review.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE article (
                id UUID NOT NULL,
                legacy_id INT DEFAULT NULL,
                slug VARCHAR(160) NOT NULL,
                title VARCHAR(255) NOT NULL,
                body TEXT NOT NULL,
                cover_image VARCHAR(255) DEFAULT NULL,
                published_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                published BOOLEAN NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX article_slug_uniq ON article (slug)');
        $this->addSql('CREATE UNIQUE INDEX article_legacy_uniq ON article (legacy_id)');
        $this->addSql("COMMENT ON COLUMN article.id IS '(DC2Type:ulid)'");

        $this->addSql(<<<'SQL'
            CREATE TABLE content_page (
                id UUID NOT NULL,
                legacy_id INT DEFAULT NULL,
                slug VARCHAR(160) NOT NULL,
                title VARCHAR(255) NOT NULL,
                body TEXT NOT NULL,
                meta_description TEXT DEFAULT NULL,
                menu_label VARCHAR(255) DEFAULT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX content_page_slug_uniq ON content_page (slug)');
        $this->addSql('CREATE UNIQUE INDEX content_page_legacy_uniq ON content_page (legacy_id)');
        $this->addSql("COMMENT ON COLUMN content_page.id IS '(DC2Type:ulid)'");

        $this->addSql(<<<'SQL'
            CREATE TABLE commune (
                id UUID NOT NULL,
                legacy_id INT DEFAULT NULL,
                slug VARCHAR(160) NOT NULL,
                name VARCHAR(120) NOT NULL,
                postal_code VARCHAR(10) NOT NULL,
                description TEXT NOT NULL,
                latitude DOUBLE PRECISION DEFAULT NULL,
                longitude DOUBLE PRECISION DEFAULT NULL,
                meta_description TEXT DEFAULT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX commune_slug_uniq ON commune (slug)');
        $this->addSql('CREATE UNIQUE INDEX commune_legacy_uniq ON commune (legacy_id)');
        $this->addSql("COMMENT ON COLUMN commune.id IS '(DC2Type:ulid)'");

        $this->addSql(<<<'SQL'
            CREATE TABLE review (
                id UUID NOT NULL,
                legacy_id INT DEFAULT NULL,
                author VARCHAR(100) NOT NULL,
                rating SMALLINT NOT NULL,
                comment TEXT NOT NULL,
                reviewed_on DATE NOT NULL,
                source VARCHAR(50) DEFAULT NULL,
                active BOOLEAN NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX review_legacy_uniq ON review (legacy_id)');
        $this->addSql("COMMENT ON COLUMN review.id IS '(DC2Type:ulid)'");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE review');
        $this->addSql('DROP TABLE commune');
        $this->addSql('DROP TABLE content_page');
        $this->addSql('DROP TABLE article');
    }
}
