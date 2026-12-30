<?php

declare(strict_types=1);

namespace App\Backoffice\Form;

use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\Form\FormView;

final class MarkdownTextareaType extends TextareaType
{
    public function finishView(FormView $view, FormInterface $form, array $options): void
    {
        parent::finishView($view, $form, $options);
        $view->vars['attr']['data-controller'] = 'markdown-editor';
        $view->vars['attr']['rows'] ??= 8;
    }
}
