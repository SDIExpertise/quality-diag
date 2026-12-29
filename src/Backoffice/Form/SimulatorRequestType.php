<?php

declare(strict_types=1);

namespace App\Backoffice\Form;

use App\Project\Enum\ProjectType;
use App\Property\Enum\PropertyType;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\IntegerType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;

final class SimulatorRequestType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('projectType', ChoiceType::class, [
                'label' => 'Type de projet',
                'choices' => array_combine(
                    array_map(fn (ProjectType $t) => $t->label(), ProjectType::cases()),
                    array_map(fn (ProjectType $t) => $t->value, ProjectType::cases()),
                ),
                'required' => true,
            ])
            ->add('propertyType', ChoiceType::class, [
                'label' => 'Type de bien',
                'choices' => array_combine(
                    array_map(fn (PropertyType $t) => $t->label(), PropertyType::cases()),
                    array_map(fn (PropertyType $t) => $t->value, PropertyType::cases()),
                ),
                'required' => true,
            ])
            ->add('surface', IntegerType::class, [
                'label' => 'Surface (m²)',
                'required' => false,
                'attr' => ['placeholder' => 'ex : 65', 'min' => 1],
            ])
            ->add('constructionYear', IntegerType::class, [
                'label' => 'Année de construction',
                'required' => false,
                'attr' => ['placeholder' => 'ex : 1975', 'min' => 1800, 'max' => 2026],
            ])
            ->add('simulate', SubmitType::class, [
                'label' => 'Simuler',
                'attr' => ['class' => 'btn btn-primary'],
            ]);
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'method' => 'GET',
            'csrf_protection' => false,
        ]);
    }
}
