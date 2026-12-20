<?php

declare(strict_types=1);

namespace App\Content\Entity;

use App\Content\Repository\TeamMemberRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

/**
 * Membre de l'équipe Quality'Diag — sert à la fois :
 * - le carousel Homepage & la page /equipe
 * - les fiches profils SEO E-E-A-T (/equipe/{slug}) et signatures d'articles
 * - la preuve métier & certifications vérifiables (/certifications + lien Annuaire Ministère).
 */
#[ORM\Entity(repositoryClass: TeamMemberRepository::class)]
#[ORM\Table(name: 'team_member')]
#[ORM\UniqueConstraint(name: 'team_member_slug_uniq', columns: ['slug'])]
class TeamMember implements \Stringable
{
    public const DEPT_DIRECTION = 'direction';
    public const DEPT_TECHNICIAN = 'technician';
    public const DEPT_CUSTOMER_SERVICE = 'customer_service';
    public const DEPT_SALES = 'sales';

    public const DEPARTMENT_LABELS = [
        self::DEPT_DIRECTION => 'Direction',
        self::DEPT_TECHNICIAN => 'Diagnostiqueurs certifiés',
        self::DEPT_CUSTOMER_SERVICE => 'Service client',
        self::DEPT_SALES => 'Technico-Commercial',
    ];

    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\Column(type: Types::STRING, length: 120)]
    private string $slug = '';

    #[ORM\Column(type: Types::STRING, length: 140)]
    private string $fullName = '';

    #[ORM\Column(type: Types::STRING, length: 140)]
    private string $role = '';

    #[ORM\Column(type: Types::STRING, length: 32)]
    private string $department = self::DEPT_TECHNICIAN;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $photo = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $bio = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $missionQuote = null;

    #[ORM\Column(type: Types::INTEGER, nullable: true)]
    private ?int $joinedYear = null;

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $education = null;

    /** @var list<string> */
    #[ORM\Column(type: Types::JSON)]
    private array $expertises = [];

    #[ORM\Column(type: Types::STRING, length: 255, nullable: true)]
    private ?string $linkedinUrl = null;

    #[ORM\Column(type: Types::STRING, length: 180, nullable: true)]
    private ?string $email = null;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $isCertified = false;

    #[ORM\Column(type: Types::STRING, length: 500, nullable: true)]
    private ?string $ministryDirectoryUrl = null;

    /**
     * Liste de certifications COFRAC :
     * [{domain: string, number: string, organization: string, validUntil: string}]
     *
     * @var list<array{domain: string, number?: string, organization?: string, validUntil?: string}>
     */
    #[ORM\Column(type: Types::JSON)]
    private array $certifications = [];

    #[ORM\Column(type: Types::INTEGER)]
    private int $position = 0;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $active = true;

    #[ORM\Column(type: Types::BOOLEAN)]
    private bool $showOnHome = true;

    public function __construct(
        string $slug = '',
        string $fullName = '',
        string $role = '',
        string $department = self::DEPT_TECHNICIAN,
        bool $isCertified = false,
        int $position = 0,
    ) {
        $this->id = new Ulid();
        $this->slug = $slug;
        $this->fullName = $fullName;
        $this->role = $role;
        $this->department = $department;
        $this->isCertified = $isCertified;
        $this->position = $position;
    }

    public function id(): Ulid { return $this->id; }
    public function slug(): string { return $this->slug; }
    public function setSlug(string $slug): void { $this->slug = trim($slug); }
    public function fullName(): string { return $this->fullName; }
    public function setFullName(string $fullName): void { $this->fullName = trim($fullName); }
    public function role(): string { return $this->role; }
    public function setRole(string $role): void { $this->role = trim($role); }
    public function department(): string { return $this->department; }
    public function setDepartment(string $department): void { $this->department = $department; }
    public function departmentLabel(): string { return self::DEPARTMENT_LABELS[$this->department] ?? 'Équipe'; }
    public function photo(): ?string { return $this->photo; }
    public function setPhoto(?string $photo): void { $this->photo = $photo; }
    public function bio(): ?string { return $this->bio; }
    public function setBio(?string $bio): void { $this->bio = $bio; }
    public function missionQuote(): ?string { return $this->missionQuote; }
    public function setMissionQuote(?string $missionQuote): void { $this->missionQuote = $missionQuote; }
    public function joinedYear(): ?int { return $this->joinedYear; }
    public function setJoinedYear(?int $joinedYear): void { $this->joinedYear = $joinedYear; }
    public function education(): ?string { return $this->education; }
    public function setEducation(?string $education): void { $this->education = $education; }

    /** @return list<string> */
    public function expertises(): array { return array_values(array_filter(array_map('strval', $this->expertises))); }

    /** @param array<int|string, mixed> $expertises */
    public function setExpertises(array $expertises): void
    {
        $this->expertises = array_values(array_filter(array_map(static fn ($v) => trim((string) $v), $expertises)));
    }

    public function linkedinUrl(): ?string { return $this->linkedinUrl; }
    public function setLinkedinUrl(?string $linkedinUrl): void { $this->linkedinUrl = $linkedinUrl; }
    public function email(): ?string { return $this->email; }
    public function setEmail(?string $email): void { $this->email = $email; }
    public function isCertified(): bool { return $this->isCertified; }
    public function setIsCertified(bool $isCertified): void { $this->isCertified = $isCertified; }
    public function ministryDirectoryUrl(): ?string { return $this->ministryDirectoryUrl; }
    public function setMinistryDirectoryUrl(?string $url): void { $this->ministryDirectoryUrl = $url; }

    /** @return list<array{domain: string, number?: string, organization?: string, validUntil?: string}> */
    public function certifications(): array { return $this->certifications; }

    /** @param list<array{domain: string, number?: string, organization?: string, validUntil?: string}> $certifications */
    public function setCertifications(array $certifications): void { $this->certifications = $certifications; }

    /**
     * Format texte éditable en BO (1 ligne par certificat : "Domaine | N° | Organisme | Validité").
     */
    public function getCertificationsText(): string
    {
        $lines = [];
        foreach ($this->certifications as $c) {
            $lines[] = implode(' | ', [
                trim((string) ($c['domain'] ?? '')),
                trim((string) ($c['number'] ?? '')),
                trim((string) ($c['organization'] ?? '')),
                trim((string) ($c['validUntil'] ?? '')),
            ]);
        }

        return implode("\n", $lines);
    }

    public function setCertificationsText(?string $text): void
    {
        $parsed = [];
        foreach (preg_split('/\r?\n/', (string) ($text ?? '')) ?: [] as $line) {
            $line = trim($line);
            if ('' === $line) {
                continue;
            }
            $parts = array_map('trim', explode('|', $line));
            if ('' === ($parts[0] ?? '')) {
                continue;
            }
            $parsed[] = [
                'domain' => $parts[0],
                'number' => $parts[1] ?? '',
                'organization' => $parts[2] ?? '',
                'validUntil' => $parts[3] ?? '',
            ];
        }

        $this->certifications = $parsed;
    }

    public function position(): int { return $this->position; }
    public function setPosition(int $position): void { $this->position = $position; }
    public function isActive(): bool { return $this->active; }
    public function setActive(bool $active): void { $this->active = $active; }
    public function isShowOnHome(): bool { return $this->showOnHome; }
    public function setShowOnHome(bool $showOnHome): void { $this->showOnHome = $showOnHome; }

    public function firstName(): string
    {
        $parts = preg_split('/\s+/', trim($this->fullName)) ?: [];

        return $parts[0] ?? $this->fullName;
    }

    public function initials(): string
    {
        $parts = array_values(array_filter(preg_split('/\s+/', trim($this->fullName)) ?: []));
        if ([] === $parts) {
            return 'QD';
        }
        if (1 === count($parts)) {
            return mb_strtoupper(mb_substr($parts[0], 0, 2));
        }

        return mb_strtoupper(mb_substr($parts[0], 0, 1).mb_substr($parts[count($parts) - 1], 0, 1));
    }

    public function photoPath(): ?string
    {
        if (null === $this->photo || '' === trim($this->photo)) {
            return null;
        }
        if (str_starts_with($this->photo, '/') || str_starts_with($this->photo, 'http')) {
            return $this->photo;
        }

        return '/uploads/team/'.$this->photo;
    }

    public function __toString(): string
    {
        return $this->fullName;
    }
}
