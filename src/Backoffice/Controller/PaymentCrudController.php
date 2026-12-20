<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Payment\Entity\Payment;
use App\Payment\Enum\PaymentStatus;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IdField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\ChoiceFilter;

use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class PaymentCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return Payment::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Paiement')
            ->setEntityLabelInPlural('Paiements')
            ->setDefaultSort(['createdAt' => 'DESC'])
            ->setSearchFields(['provider', 'providerReference'])
            ->showEntityActionsInlined();
    }

    public function configureFields(string $pageName): iterable
    {
        yield IdField::new('id')->onlyOnDetail();
        yield TextField::new('orderId', 'Commande')
            ->formatValue(fn ($v) => (string) $v);
        yield TextField::new('provider', 'Prestataire');
        yield TextField::new('providerReference', 'Référence prestataire');
        yield TextField::new('amount', 'Montant')
            ->formatValue(fn ($v, Payment $p) => number_format((float) $p->amount()->amount, 2, ',', ' ') . ' ' . $p->amount()->currency->code);
        yield TextField::new('status', 'Statut')
            ->formatValue(fn (PaymentStatus $v) => $v->value);
        yield DateTimeField::new('createdAt', 'Créé le')
            ->setFormat('dd/MM/yyyy HH:mm');
        yield DateTimeField::new('paidAt', 'Payé le')
            ->setFormat('dd/MM/yyyy HH:mm')
            ->hideOnIndex();
        yield DateTimeField::new('refundedAt', 'Remboursé le')
            ->setFormat('dd/MM/yyyy HH:mm')
            ->hideOnIndex();
    }

    public function configureFilters(Filters $filters): Filters
    {
        $statuses = array_combine(
            array_map(fn (PaymentStatus $s) => $s->value, PaymentStatus::cases()),
            array_map(fn (PaymentStatus $s) => $s->value, PaymentStatus::cases()),
        );

        return $filters->add(
            ChoiceFilter::new('status', 'Statut')->setChoices($statuses)
        );
    }

    public function configureActions(Actions $actions): Actions
    {
        return $actions
            ->disable(Action::NEW, Action::EDIT, Action::DELETE);
    }
}
