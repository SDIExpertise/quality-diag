<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Content\Entity\Commune;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\NumberField;
use EasyCorp\Bundle\EasyAdminBundle\Field\SlugField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextEditorField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;

/** @extends AbstractCrudController<Commune> */
final class CommuneCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return Commune::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Page Ville')
            ->setEntityLabelInPlural('Pages Villes (SEO Local)')
            ->setDefaultSort(['name' => 'ASC'])
            ->setSearchFields(['name', 'postalCode', 'slug']);
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('name', 'Commune');
        yield TextField::new('postalCode', 'Code postal');
        yield SlugField::new('slug', 'Slug')->setTargetFieldName('name');
        yield TextareaField::new('metaDescription', 'Meta description SEO')->hideOnIndex();
        yield TextEditorField::new('description', 'Contenu SEO')->hideOnIndex();
        yield NumberField::new('latitude', 'Latitude')->setNumDecimals(6)->hideOnIndex();
        yield NumberField::new('longitude', 'Longitude')->setNumDecimals(6)->hideOnIndex();
    }
}
