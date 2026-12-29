<?php

declare(strict_types=1);

namespace App\Backoffice\Field;

use App\Backoffice\Form\QualificationConditionsType;
use EasyCorp\Bundle\EasyAdminBundle\Contracts\Field\FieldInterface;
use EasyCorp\Bundle\EasyAdminBundle\Field\FieldTrait;
use Symfony\Contracts\Translation\TranslatableInterface;

/**
 * Custom EasyAdmin field for qualification rule conditions.
 *
 * Uses QualificationConditionsType (visual checkboxes) as its form widget.
 * Unlike TextField, this class is NOT matched by TextConfigurator::supports(),
 * so array-valued properties never trigger the "can't be converted to string" exception.
 */
final class ConditionsField implements FieldInterface
{
    use FieldTrait;

    public static function new(string $propertyName, TranslatableInterface|string|bool|null $label = null): self
    {
        return (new self())
            ->setProperty($propertyName)
            ->setLabel($label ?? false)
            ->setFormType(QualificationConditionsType::class)
            ->setTemplateName('crud/field/array');
    }
}
