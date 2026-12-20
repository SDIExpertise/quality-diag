<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Content\Entity\Review;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IntegerField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;

/** @extends AbstractCrudController<Review> */
final class ReviewCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return Review::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Avis client')
            ->setEntityLabelInPlural('Avis clients')
            ->setDefaultSort(['reviewedOn' => 'DESC']);
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('author', 'Auteur');
        yield IntegerField::new('rating', 'Note (/5)');
        yield TextField::new('source', 'Source');
        yield DateField::new('reviewedOn', 'Date');
        yield BooleanField::new('active', 'Actif');
        yield TextareaField::new('comment', 'Commentaire')->hideOnIndex();
    }
}
