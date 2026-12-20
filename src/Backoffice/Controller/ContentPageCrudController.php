<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Content\Entity\ContentPage;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\SlugField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextEditorField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;

/** @extends AbstractCrudController<ContentPage> */
final class ContentPageCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return ContentPage::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Guide / Page')
            ->setEntityLabelInPlural('Guides & Pages')
            ->setDefaultSort(['title' => 'ASC'])
            ->setSearchFields(['title', 'slug', 'menuLabel', 'metaDescription']);
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('title', 'Titre');
        yield TextField::new('menuLabel', 'Libellé menu');
        yield SlugField::new('slug', 'Slug')->setTargetFieldName('title');
        yield TextareaField::new('metaDescription', 'Meta description SEO')->hideOnIndex();
        yield TextEditorField::new('body', 'Contenu')->hideOnIndex();
    }
}
