<?php

declare(strict_types=1);

namespace App\Shared\Address;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Embeddable]
final class Address
{
    public function __construct(
        #[ORM\Column(type: 'string', length: 255)]
        public readonly string $street,
        #[ORM\Column(type: 'string', length: 10)]
        public readonly string $postalCode,
        #[ORM\Column(type: 'string', length: 100)]
        public readonly string $city,
        #[ORM\Column(type: 'string', length: 100)]
        public readonly string $country,
        #[ORM\Column(type: 'string', length: 100, nullable: true)]
        public readonly ?string $complement = null,
    ) {
        if ('' === trim($street) || '' === trim($postalCode) || '' === trim($city) || '' === trim($country)) {
            throw new \InvalidArgumentException('Address fields must not be empty.');
        }
    }

    public function equals(self $other): bool
    {
        return $this->street === $other->street
            && $this->postalCode === $other->postalCode
            && $this->city === $other->city
            && $this->country === $other->country
            && $this->complement === $other->complement;
    }
}
