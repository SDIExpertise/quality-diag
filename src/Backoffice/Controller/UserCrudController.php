<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Customer\Entity\Customer;
use Doctrine\ORM\EntityManagerInterface;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Context\AdminContext;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IdField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\BooleanFilter;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminRoute;
use EasyCorp\Bundle\EasyAdminBundle\Router\AdminUrlGenerator;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class UserCrudController extends AbstractCrudController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly AdminUrlGenerator $adminUrlGenerator,
    ) {}

    public static function getEntityFqcn(): string
    {
        return Customer::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Utilisateur')
            ->setEntityLabelInPlural('Utilisateurs')
            ->setDefaultSort(['createdAt' => 'DESC'])
            ->setSearchFields(['email', 'firstName', 'lastName'])
            ->showEntityActionsInlined();
    }

    public function configureFields(string $pageName): iterable
    {
        yield IdField::new('id')->onlyOnDetail();
        yield TextField::new('email', 'Email');
        yield TextField::new('firstName', 'Prénom');
        yield TextField::new('lastName', 'Nom');
        yield TextField::new('roles', 'Rôles')
            ->formatValue(fn (array $v) => implode(', ', array_filter($v, fn (string $r) => $r !== 'ROLE_USER')))
            ->setSortable(false);
        yield BooleanField::new('verified', 'Vérifié')->renderAsSwitch(false);
        yield DateTimeField::new('createdAt', 'Inscrit le')
            ->setFormat('dd/MM/yyyy HH:mm');
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters->add(BooleanFilter::new('verified', 'Email vérifié'));
    }

    public function configureActions(Actions $actions): Actions
    {
        $grantAdmin = Action::new('grantAdmin', 'Rendre admin', 'fa fa-user-shield')
            ->linkToCrudAction('grantAdmin')
            ->displayIf(static fn (Customer $c) => !in_array('ROLE_ADMIN', $c->getRoles(), true))
            ->addCssClass('btn btn-sm btn-primary');

        $revokeAdmin = Action::new('revokeAdmin', 'Révoquer admin', 'fa fa-user-slash')
            ->linkToCrudAction('revokeAdmin')
            ->displayIf(static fn (Customer $c) => in_array('ROLE_ADMIN', $c->getRoles(), true))
            ->addCssClass('btn btn-sm btn-danger');

        $grantEditor = Action::new('grantEditor', 'Rendre éditeur', 'fa fa-pen')
            ->linkToCrudAction('grantEditor')
            ->displayIf(static fn (Customer $c) => !in_array('ROLE_EDITOR', $c->getRoles(), true) && !in_array('ROLE_ADMIN', $c->getRoles(), true))
            ->addCssClass('btn btn-sm btn-secondary');

        $revokeEditor = Action::new('revokeEditor', 'Révoquer éditeur', 'fa fa-times')
            ->linkToCrudAction('revokeEditor')
            ->displayIf(static fn (Customer $c) => in_array('ROLE_EDITOR', $c->getRoles(), true))
            ->addCssClass('btn btn-sm btn-warning');

        return $actions
            ->add(Crud::PAGE_INDEX, $grantAdmin)
            ->add(Crud::PAGE_INDEX, $revokeAdmin)
            ->add(Crud::PAGE_INDEX, $grantEditor)
            ->add(Crud::PAGE_INDEX, $revokeEditor)
            ->add(Crud::PAGE_DETAIL, $grantAdmin)
            ->add(Crud::PAGE_DETAIL, $revokeAdmin)
            ->add(Crud::PAGE_DETAIL, $grantEditor)
            ->add(Crud::PAGE_DETAIL, $revokeEditor)
            ->disable(Action::NEW, Action::EDIT, Action::DELETE);
    }

    #[AdminRoute('/user/{entityId}/grant-admin', name: 'user_grant_admin')]
    public function grantAdmin(AdminContext $context): Response
    {
        /** @var Customer $customer */
        $customer = $context->getEntity()->getInstance();
        $customer->grantRole('ROLE_ADMIN', new \DateTimeImmutable());
        $this->em->flush();
        $this->addFlash('success', sprintf('%s est maintenant administrateur.', $customer->email()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/user/{entityId}/revoke-admin', name: 'user_revoke_admin')]
    public function revokeAdmin(AdminContext $context): Response
    {
        /** @var Customer $customer */
        $customer = $context->getEntity()->getInstance();
        $customer->revokeRole('ROLE_ADMIN', new \DateTimeImmutable());
        $this->em->flush();
        $this->addFlash('success', sprintf('Droits admin révoqués pour %s.', $customer->email()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/user/{entityId}/grant-editor', name: 'user_grant_editor')]
    public function grantEditor(AdminContext $context): Response
    {
        /** @var Customer $customer */
        $customer = $context->getEntity()->getInstance();
        $customer->grantRole('ROLE_EDITOR', new \DateTimeImmutable());
        $this->em->flush();
        $this->addFlash('success', sprintf('%s dispose maintenant du rôle éditeur (CMS / SEO).', $customer->email()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/user/{entityId}/revoke-editor', name: 'user_revoke_editor')]
    public function revokeEditor(AdminContext $context): Response
    {
        /** @var Customer $customer */
        $customer = $context->getEntity()->getInstance();
        $customer->revokeRole('ROLE_EDITOR', new \DateTimeImmutable());
        $this->em->flush();
        $this->addFlash('success', sprintf('Rôle éditeur révoqué pour %s.', $customer->email()));

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }
}
