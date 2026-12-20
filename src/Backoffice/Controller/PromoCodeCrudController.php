<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Pricing\Entity\PromoCode;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\ChoiceField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IntegerField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/** @extends AbstractCrudController<PromoCode> */
#[IsGranted('ROLE_ADMIN')]
final class PromoCodeCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return PromoCode::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Code promo')
            ->setEntityLabelInPlural('Codes promo')
            ->setDefaultSort(['createdAt' => 'DESC']);
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('code', 'Code');
        yield TextField::new('label', 'Libellé');
        yield ChoiceField::new('discountType', 'Type')->setChoices([
            'Pourcentage (%)' => PromoCode::TYPE_PERCENT,
            'Montant fixe (€ TTC)' => PromoCode::TYPE_FIXED,
        ]);
        yield TextField::new('discountValue', 'Valeur');
        yield TextField::new('minOrderTtc', 'Minimum commande (€)')->hideOnIndex();
        yield IntegerField::new('maxUses', 'Max utilisations')->hideOnIndex();
        yield IntegerField::new('usedCount', 'Utilisations')->onlyOnIndex();
        yield DateTimeField::new('validFrom', 'Valide dès')->hideOnIndex();
        yield DateTimeField::new('validUntil', 'Valide jusqu’au')->hideOnIndex();
        yield BooleanField::new('active', 'Actif');
    }
}
