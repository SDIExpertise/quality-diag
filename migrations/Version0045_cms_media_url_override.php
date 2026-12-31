<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0045_cms_media_url_override extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add url_override to cms_media for legacy /userfiles/image/* entries.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            ALTER TABLE cms_media
                ADD COLUMN IF NOT EXISTS url_override VARCHAR(500) DEFAULT NULL
        SQL);
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE cms_media DROP COLUMN IF EXISTS url_override');
    }
}
