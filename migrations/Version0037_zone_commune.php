<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version0037_zone_commune extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create zone_commune, travel_rule, zone_config tables for the Secteurs & Déplacements module.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE zone_commune (
                id UUID NOT NULL,
                code_postal VARCHAR(10) NOT NULL,
                commune VARCHAR(150) NOT NULL,
                departement VARCHAR(10) NOT NULL,
                code_insee VARCHAR(15) DEFAULT NULL,
                latitude DOUBLE PRECISION DEFAULT NULL,
                longitude DOUBLE PRECISION DEFAULT NULL,
                bureau_serris_km DOUBLE PRECISION DEFAULT NULL,
                andre_km DOUBLE PRECISION DEFAULT NULL,
                lucas_km DOUBLE PRECISION DEFAULT NULL,
                sebastien_km DOUBLE PRECISION DEFAULT NULL,
                bureau_serris_min INT DEFAULT NULL,
                andre_min INT DEFAULT NULL,
                lucas_min INT DEFAULT NULL,
                sebastien_min INT DEFAULT NULL,
                zone_status VARCHAR(20) NOT NULL DEFAULT 'en_zone',
                forced_technicien VARCHAR(50) DEFAULT NULL,
                allow_online_booking BOOLEAN NOT NULL DEFAULT TRUE,
                updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);

        $this->addSql('CREATE UNIQUE INDEX zone_commune_uniq ON zone_commune (code_postal, commune)');
        $this->addSql('CREATE INDEX idx_zone_commune_cp ON zone_commune (code_postal)');
        $this->addSql('CREATE INDEX idx_zone_commune_status ON zone_commune (zone_status)');

        $this->addSql(<<<'SQL'
            CREATE TABLE travel_rule (
                id SERIAL NOT NULL,
                min_km DOUBLE PRECISION NOT NULL,
                max_km DOUBLE PRECISION DEFAULT NULL,
                supplement_eur NUMERIC(10, 2) NOT NULL DEFAULT 0,
                allow_online_booking BOOLEAN NOT NULL DEFAULT TRUE,
                position INT NOT NULL DEFAULT 0,
                PRIMARY KEY(id)
            )
        SQL);

        $this->addSql(<<<'SQL'
            CREATE TABLE zone_config (
                id INT NOT NULL,
                assignment_criterion VARCHAR(30) NOT NULL DEFAULT 'plus_proche_km',
                PRIMARY KEY(id)
            )
        SQL);

        // Seed par défaut : critère = Plus proche en km
        $this->addSql("INSERT INTO zone_config (id, assignment_criterion) VALUES (1, 'plus_proche_km')");

        // Seed tranches de frais par défaut
        $this->addSql("INSERT INTO travel_rule (min_km, max_km, supplement_eur, allow_online_booking, position) VALUES (0, 40, 0.00, TRUE, 1)");
        $this->addSql("INSERT INTO travel_rule (min_km, max_km, supplement_eur, allow_online_booking, position) VALUES (40, 80, 20.00, TRUE, 2)");
        $this->addSql("INSERT INTO travel_rule (min_km, max_km, supplement_eur, allow_online_booking, position) VALUES (80, NULL, 0.00, FALSE, 3)");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE zone_commune');
        $this->addSql('DROP TABLE travel_rule');
        $this->addSql('DROP TABLE zone_config');
    }
}
