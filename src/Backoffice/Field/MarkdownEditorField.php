<?php

declare(strict_types=1);

namespace App\Backoffice\Field;

use EasyCorp\Bundle\EasyAdminBundle\Contracts\Field\FieldInterface;
use EasyCorp\Bundle\EasyAdminBundle\Field\FieldTrait;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Contracts\Translation\TranslatableInterface;

final class MarkdownEditorField implements FieldInterface
{
    use FieldTrait;

    public static function new(string $propertyName, TranslatableInterface|string|bool|null $label = null): self
    {
        return (new self())
            ->setProperty($propertyName)
            ->setLabel($label ?? false)
            ->setFormType(TextareaType::class)
            ->setFormTypeOption('attr', [
                'data-controller' => 'markdown-editor',
                'rows'            => 8,
            ])
            ->setTemplatePath('fields/markdown_editor.html.twig');
    }

    public function setNumOfRows(int $rows): static
    {
        return $this->setFormTypeOption('attr.rows', $rows);
    }
}
