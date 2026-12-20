<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Content\Entity\Article;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\AssociationField;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\SlugField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextEditorField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\BooleanFilter;

/** @extends AbstractCrudController<Article> */
final class ArticleCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return Article::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Article')
            ->setEntityLabelInPlural('Articles / Conseils')
            ->setDefaultSort(['publishedAt' => 'DESC'])
            ->setSearchFields(['title', 'slug', 'body']);
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters
            ->add(BooleanFilter::new('published', 'Publié'))
            ->add(BooleanFilter::new('aiAssisted', 'Assistance IA'));
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('title', 'Titre');
        yield AssociationField::new('author', 'Auteur (E-E-A-T)')->setRequired(false);
        yield SlugField::new('slug', 'Slug')->setTargetFieldName('title')->hideOnIndex();
        yield TextField::new('coverImage', 'Image de couverture (URL /userfiles/...)')->hideOnIndex();
        yield DateTimeField::new('publishedAt', 'Date de publication')->setFormat('dd/MM/yyyy HH:mm');
        yield BooleanField::new('published', 'Publié');
        yield BooleanField::new('aiAssisted', 'Assistance IA')
            ->setHelp("Affiche la mention « avec l'assistance de l'IA » à côté de l'auteur.");
        yield TextEditorField::new('body', 'Contenu')->hideOnIndex();
    }
}
