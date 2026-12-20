<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0029_article_votes extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add helpful_yes and helpful_no vote counters to article table';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE article ADD helpful_yes INT DEFAULT 0 NOT NULL');
        $this->addSql('ALTER TABLE article ADD helpful_no INT DEFAULT 0 NOT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE article DROP helpful_yes');
        $this->addSql('ALTER TABLE article DROP helpful_no');
    }
}
