<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Appointment\Entity\Appointment;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/** @extends AbstractCrudController<Appointment> */
#[IsGranted('ROLE_ADMIN')]
final class AppointmentCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return Appointment::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Rendez-vous')
            ->setEntityLabelInPlural('Rendez-vous')
            ->setDefaultSort(['startAt' => 'DESC']);
    }

    public function configureActions(Actions $actions): Actions
    {
        return $actions
            ->add(Crud::PAGE_INDEX, Action::DETAIL)
            ->disable(Action::NEW, Action::EDIT, Action::DELETE);
    }

    public function configureFields(string $pageName): iterable
    {
        yield DateTimeField::new('startAt', 'Début')->setFormat('dd/MM/yyyy HH:mm');
        yield DateTimeField::new('endAt', 'Fin')->setFormat('HH:mm');
        yield TextField::new('status', 'Statut')->formatValue(fn ($v) => $v->value);
        yield TextField::new('assignmentStatus', 'Affectation')->formatValue(fn ($v) => $v->value);
        yield TextField::new('location', 'Adresse');
        yield DateTimeField::new('createdAt', 'Créé le')->setFormat('dd/MM/yyyy HH:mm')->hideOnIndex();
    }
}
