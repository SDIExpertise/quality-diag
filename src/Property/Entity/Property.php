<?php

declare(strict_types=1);

namespace App\Property\Entity;

use App\Customer\Entity\Customer;
use App\Property\Enum\PropertyType;
use App\Property\Repository\PropertyRepository;
use App\Shared\Address\Address;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Ulid;

#[ORM\Entity(repositoryClass: PropertyRepository::class)]
#[ORM\Table(name: 'property')]
#[ORM\Index(name: 'property_customer_idx', columns: ['customer_id'])]
#[ORM\Index(name: 'property_type_idx', columns: ['type'])]
class Property
{
    #[ORM\Id]
    #[ORM\Column(type: 'ulid', unique: true)]
    private Ulid $id;

    #[ORM\ManyToOne(targetEntity: Customer::class)]
    #[ORM\JoinColumn(name: 'customer_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?Customer $customer;

    #[ORM\Embedded(class: Address::class, columnPrefix: 'address_')]
    private Address $address;

    #[ORM\Column(type: Types::STRING, enumType: PropertyType::class, length: 32)]
    private PropertyType $type;

    /** Surface habitable en m². */
    #[ORM\Column(type: Types::INTEGER, nullable: true)]
    private ?int $surface;

    #[ORM\Column(type: Types::SMALLINT, nullable: true)]
    private ?int $constructionYear;

    #[ORM\Column(type: Types::SMALLINT, nullable: true)]
    private ?int $floor;

    #[ORM\Column(type: Types::SMALLINT, nullable: true)]
    private ?int $roomCount;

    #[ORM\Column(type: Types::SMALLINT, nullable: true)]
    private ?int $levelCount;

    /**
     * Champs descriptifs libres : cave, garage, dépendances, occupation, etc.
     * Clés stables : hasCellar, hasGarage, hasDependencies, occupation, additionalInfo.
     *
     * @var array<string, mixed>
     */
    #[ORM\Column(type: Types::JSON)]
    private array $characteristics;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    public function __construct(
        ?Customer $customer,
        Address $address,
        PropertyType $type,
        ?int $surface = null,
        ?int $constructionYear = null,
        ?int $floor = null,
        ?int $roomCount = null,
        ?int $levelCount = null,
        array $characteristics = [],
    ) {
        $this->id = new Ulid();
        $this->customer = $customer;
        $this->address = $address;
        $this->type = $type;
        $this->surface = $surface;
        $this->constructionYear = $constructionYear;
        $this->floor = $floor;
        $this->roomCount = $roomCount;
        $this->levelCount = $levelCount;
        $this->characteristics = $characteristics;
        $this->createdAt = new \DateTimeImmutable();
    }

    public function id(): Ulid
    {
        return $this->id;
    }

    public function customer(): ?Customer
    {
        return $this->customer;
    }

    public function address(): Address
    {
        return $this->address;
    }

    public function type(): PropertyType
    {
        return $this->type;
    }

    public function surface(): ?int
    {
        return $this->surface;
    }

    public function constructionYear(): ?int
    {
        return $this->constructionYear;
    }

    public function floor(): ?int
    {
        return $this->floor;
    }

    public function roomCount(): ?int
    {
        return $this->roomCount;
    }

    public function levelCount(): ?int
    {
        return $this->levelCount;
    }

    /** @return array<string, mixed> */
    public function characteristics(): array
    {
        return $this->characteristics;
    }

    public function createdAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function updateAddress(Address $address): void
    {
        $this->address = $address;
    }

    public function updateType(PropertyType $type): void
    {
        $this->type = $type;
    }

    public function updateDetails(
        ?int $surface,
        ?int $constructionYear,
        ?int $floor,
        ?int $roomCount,
        ?int $levelCount,
        array $characteristics,
    ): void {
        $this->surface = $surface;
        $this->constructionYear = $constructionYear;
        $this->floor = $floor;
        $this->roomCount = $roomCount;
        $this->levelCount = $levelCount;
        $this->characteristics = $characteristics;
    }
}
