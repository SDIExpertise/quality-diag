<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;
use Symfony\Component\Uid\Ulid;

final class Version0027_team_member extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create team_member table (E-E-A-T + certifications COFRAC), add article.author_id FK, and seed Quality\'Diag team.';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE team_member (
                id UUID NOT NULL,
                slug VARCHAR(120) NOT NULL,
                full_name VARCHAR(140) NOT NULL,
                role VARCHAR(140) NOT NULL,
                department VARCHAR(32) NOT NULL,
                photo VARCHAR(255) DEFAULT NULL,
                bio TEXT DEFAULT NULL,
                mission_quote TEXT DEFAULT NULL,
                joined_year INT DEFAULT NULL,
                education VARCHAR(255) DEFAULT NULL,
                expertises JSON NOT NULL,
                linkedin_url VARCHAR(255) DEFAULT NULL,
                email VARCHAR(180) DEFAULT NULL,
                is_certified BOOLEAN NOT NULL,
                ministry_directory_url VARCHAR(500) DEFAULT NULL,
                certifications JSON NOT NULL,
                position INT NOT NULL,
                active BOOLEAN NOT NULL,
                show_on_home BOOLEAN NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX team_member_slug_uniq ON team_member (slug)');

        $this->addSql('ALTER TABLE article ADD author_id UUID DEFAULT NULL');
        $this->addSql('CREATE INDEX article_author_idx ON article (author_id)');
        $this->addSql('ALTER TABLE article ADD CONSTRAINT fk_article_author FOREIGN KEY (author_id) REFERENCES team_member (id) ON DELETE SET NULL NOT DEFERRABLE INITIALLY IMMEDIATE');

        $seed = [
            [
                'slug' => 'zoulikha-sebaa',
                'full_name' => 'Zoulikha Sebaa',
                'role' => 'Fondatrice',
                'department' => 'direction',
                'bio' => 'Fondatrice de Quality’Diag, elle veille à l’indépendance, la rigueur réglementaire et la qualité de service du cabinet en Seine-et-Marne et Île-de-France.',
                'mission_quote' => 'Un diagnostic immobilier n’est pas une formalité : c’est la sécurité juridique de votre vente ou de votre location.',
                'expertises' => ['Direction & Qualité', 'Réglementation immobilière', 'Accompagnement vendeurs & bailleurs'],
                'is_certified' => false,
                'certifications' => [],
                'position' => 1,
            ],
            [
                'slug' => 'djemel-mebarki',
                'full_name' => 'Djemel Mebarki',
                'role' => "Directeur d'agence",
                'department' => 'direction',
                'bio' => 'Directeur de l’agence Quality’Diag à Serris (77), il pilote les équipes techniques, la conformité des dossiers et les relations partenaires (agences, notaires, syndics).',
                'mission_quote' => 'Réactivité terrain, clarté des rapports et zéro sous-traitance : c’est notre engagement quotidien.',
                'expertises' => ['Pilotage opérationnel', 'Partenaires & Notaires', 'Audit qualité DDT'],
                'is_certified' => false,
                'certifications' => [],
                'position' => 2,
            ],
            [
                'slug' => 'sebastien',
                'full_name' => 'Sébastien',
                'role' => 'Diagnostiqueur immobilier certifié',
                'department' => 'technician',
                'bio' => 'Diagnostiqueur immobilier certifié COFRAC, salarié de Quality’Diag, intervenant sur l’ensemble des diagnostics réglementaires vente et location.',
                'mission_quote' => 'Chaque visite est menée avec précision pour remettre un dossier complet et pédagogique sous 24 heures.',
                'expertises' => ['DPE', 'Amiante', 'Plomb (CREP)', 'Électricité', 'Gaz', 'Termites'],
                'is_certified' => true,
                'certifications' => [
                    ['domain' => 'DPE', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                    ['domain' => 'Amiante', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                    ['domain' => 'Plomb (CREP)', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                    ['domain' => 'Électricité & Gaz', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                ],
                'position' => 3,
            ],
            [
                'slug' => 'andre',
                'full_name' => 'André',
                'role' => 'Diagnostiqueur immobilier certifié',
                'department' => 'technician',
                'bio' => 'Diagnostiqueur immobilier certifié COFRAC, salarié de Quality’Diag, spécialiste des diagnostics énergétiques et des repérages techniques.',
                'mission_quote' => 'Prendre le temps d’expliquer les constats sur place évite bien des mauvaises surprises chez le notaire.',
                'expertises' => ['DPE', 'Amiante', 'Plomb (CREP)', 'Électricité', 'Gaz', 'Loi Carrez'],
                'is_certified' => true,
                'certifications' => [
                    ['domain' => 'DPE', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                    ['domain' => 'Amiante', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                    ['domain' => 'Plomb (CREP)', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                    ['domain' => 'Électricité & Gaz', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                ],
                'position' => 4,
            ],
            [
                'slug' => 'lucas',
                'full_name' => 'Lucas',
                'role' => 'Diagnostiqueur immobilier certifié',
                'department' => 'technician',
                'bio' => 'Diagnostiqueur immobilier certifié COFRAC, salarié de Quality’Diag, intervenant sur les maisons individuelles, appartements et copropriétés en Île-de-France.',
                'mission_quote' => 'Des mesures fiables et des rapports structurés pour sécuriser chaque transaction.',
                'expertises' => ['DPE', 'Amiante', 'Électricité', 'Gaz', 'Termites', 'ERP'],
                'is_certified' => true,
                'certifications' => [
                    ['domain' => 'DPE', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                    ['domain' => 'Amiante', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                    ['domain' => 'Électricité & Gaz', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                    ['domain' => 'Termites', 'number' => 'En cours de renseignement', 'organization' => 'Organisme accrédité COFRAC', 'validUntil' => 'Valide'],
                ],
                'position' => 5,
            ],
            [
                'slug' => 'virginie',
                'full_name' => 'Virginie',
                'role' => 'Service client',
                'department' => 'customer_service',
                'bio' => 'Interlocutrice dédiée au suivi des dossiers, à la planification des rendez-vous et à l’accompagnement des propriétaires avant et après visite.',
                'mission_quote' => 'Vous répondre vite, clairement et vous accompagner sereinement jusqu’à la remise de vos rapports.',
                'expertises' => ['Planification RDV', 'Suivi dossiers', 'Relation clients'],
                'is_certified' => false,
                'certifications' => [],
                'position' => 6,
            ],
            [
                'slug' => 'celine',
                'full_name' => 'Céline',
                'role' => 'Service client',
                'department' => 'customer_service',
                'bio' => 'Chargée de la relation client et de la coordination des interventions auprès des particuliers, agences immobilières et notaires.',
                'mission_quote' => 'Un interlocuteur humain et disponible à chaque étape de votre projet immobilier.',
                'expertises' => ['Coordination interventions', 'Conseil administratif', 'Relation partenaires'],
                'is_certified' => false,
                'certifications' => [],
                'position' => 7,
            ],
            [
                'slug' => 'joeffrey',
                'full_name' => 'Joeffrey',
                'role' => 'Technico-Commercial',
                'department' => 'sales',
                'bio' => 'Technico-commercial Quality’Diag, il conseille les particuliers et professionnels sur les obligations réglementaires, les devis sur mesure et les dossiers complexes.',
                'mission_quote' => 'Identifier exactement les diagnostics obligatoires pour votre bien, sans rien de superflu.',
                'expertises' => ['Devis sur mesure', 'Conseil réglementaire', 'Partenaires immobiliers'],
                'is_certified' => false,
                'certifications' => [],
                'position' => 8,
            ],
        ];

        foreach ($seed as $m) {
            $id = (new Ulid())->toRfc4122();
            $this->addSql(
                'INSERT INTO team_member (id, slug, full_name, role, department, bio, mission_quote, expertises, is_certified, certifications, position, active, show_on_home) VALUES (:id, :slug, :full_name, :role, :department, :bio, :mission_quote, :expertises, :is_certified, :certifications, :position, true, true)',
                [
                    'id' => $id,
                    'slug' => $m['slug'],
                    'full_name' => $m['full_name'],
                    'role' => $m['role'],
                    'department' => $m['department'],
                    'bio' => $m['bio'],
                    'mission_quote' => $m['mission_quote'],
                    'expertises' => json_encode($m['expertises'], JSON_THROW_ON_ERROR),
                    'is_certified' => $m['is_certified'] ? 'true' : 'false',
                    'certifications' => json_encode($m['certifications'], JSON_THROW_ON_ERROR),
                    'position' => $m['position'],
                ],
            );
        }
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE article DROP CONSTRAINT fk_article_author');
        $this->addSql('DROP INDEX article_author_idx');
        $this->addSql('ALTER TABLE article DROP author_id');
        $this->addSql('DROP TABLE team_member');
    }
}
