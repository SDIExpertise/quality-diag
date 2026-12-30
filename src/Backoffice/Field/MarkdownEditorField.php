<?php

declare(strict_types=1);

namespace App\Backoffice\Field;

use App\Backoffice\Form\MarkdownTextareaType;
use EasyCorp\Bundle\EasyAdminBundle\Contracts\Field\FieldInterface;
use EasyCorp\Bundle\EasyAdminBundle\Field\FieldTrait;
use Symfony\Contracts\Translation\TranslatableInterface;

final class MarkdownEditorField implements FieldInterface
{
    use FieldTrait;

    public static function new(string $propertyName, TranslatableInterface|string|bool|null $label = null): self
    {
        return (new self())
            ->setProperty($propertyName)
            ->setLabel($label ?? false)
            ->setFormType(MarkdownTextareaType::class)
            ->setTemplatePath('fields/markdown_editor.html.twig');
    }

    public function setNumOfRows(int $rows): static
    {
        return $this->setFormTypeOption('attr.rows', $rows);
    }
}
