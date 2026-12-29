<?php

declare(strict_types=1);

namespace App\Backoffice\Form;

use App\Project\Enum\ProjectType;
use App\Property\Enum\PropertyType;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\CallbackTransformer;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\IntegerType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\Form\FormView;
use Symfony\Component\OptionsResolver\OptionsResolver;

/**
 * Visual builder for qualification rule conditions DSL.
 * Replaces the raw JSON editor with human-readable checkboxes and dropdowns.
 *
 * DSL keys handled: project_types, property_types,
 * construction_year_before, construction_year_from, surface_min, surface_max.
 */
final class QualificationConditionsType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('project_types', ChoiceType::class, [
                'label' => 'Type de projet',
                'choices' => array_combine(
                    array_map(fn (ProjectType $t) => $t->label(), ProjectType::cases()),
                    array_map(fn (ProjectType $t) => $t->value, ProjectType::cases()),
                ),
                'multiple' => true,
                'expanded' => true,
                'required' => false,
                'attr' => ['class' => 'conditions-checkboxes'],
            ])
            ->add('property_types', ChoiceType::class, [
                'label' => 'Type de bien',
                'choices' => array_combine(
                    array_map(fn (PropertyType $t) => $t->label(), PropertyType::cases()),
                    array_map(fn (PropertyType $t) => $t->value, PropertyType::cases()),
                ),
                'multiple' => true,
                'expanded' => true,
                'required' => false,
            ])
            ->add('construction_year_before', IntegerType::class, [
                'label' => 'Année de construction strictement avant',
                'required' => false,
                'attr' => ['placeholder' => 'ex : 1949', 'min' => 1800, 'max' => 2100],
            ])
            ->add('construction_year_from', IntegerType::class, [
                'label' => 'Année de construction à partir de (inclus)',
                'required' => false,
                'attr' => ['placeholder' => 'ex : 2009', 'min' => 1800, 'max' => 2100],
            ])
            ->add('surface_min', IntegerType::class, [
                'label' => 'Surface minimale (m²)',
                'required' => false,
                'attr' => ['placeholder' => 'ex : 50', 'min' => 0],
            ])
            ->add('surface_max', IntegerType::class, [
                'label' => 'Surface maximale (m²)',
                'required' => false,
                'attr' => ['placeholder' => 'ex : 200', 'min' => 0],
            ]);

        // Transform between the entity's array DSL and this compound form
        $builder->addModelTransformer(new CallbackTransformer(
            static function (mixed $conditionsArray): array {
                if (!is_array($conditionsArray)) {
                    return [];
                }
                return [
                    'project_types' => $conditionsArray['project_types'] ?? [],
                    'property_types' => $conditionsArray['property_types'] ?? [],
                    'construction_year_before' => $conditionsArray['construction_year_before'] ?? null,
                    'construction_year_from' => $conditionsArray['construction_year_from'] ?? null,
                    'surface_min' => $conditionsArray['surface_min'] ?? null,
                    'surface_max' => $conditionsArray['surface_max'] ?? null,
                ];
            },
            static function (array $formData): array {
                $result = [];

                if (!empty($formData['project_types'])) {
                    $result['project_types'] = array_values($formData['project_types']);
                }
                if (!empty($formData['property_types'])) {
                    $result['property_types'] = array_values($formData['property_types']);
                }
                if (null !== $formData['construction_year_before']) {
                    $result['construction_year_before'] = (int) $formData['construction_year_before'];
                }
                if (null !== $formData['construction_year_from']) {
                    $result['construction_year_from'] = (int) $formData['construction_year_from'];
                }
                if (null !== $formData['surface_min']) {
                    $result['surface_min'] = (int) $formData['surface_min'];
                }
                if (null !== $formData['surface_max']) {
                    $result['surface_max'] = (int) $formData['surface_max'];
                }

                return $result;
            },
        ));
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'label' => false,
            'mapped' => true,
            'data_class' => null,
        ]);
    }
}
