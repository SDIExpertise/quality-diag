<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Quote\Entity\Quote;
use App\Quote\Enum\QuoteDeliveryChannel;
use App\Quote\Enum\QuoteStatus;
use App\Quote\Service\QuotePdfGenerator;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Context\AdminContext;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\ChoiceField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\EmailField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IntegerField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\ChoiceFilter;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminRoute;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/** @extends AbstractCrudController<Quote> */
#[IsGranted('ROLE_ADMIN')]
final class QuoteCrudController extends AbstractCrudController
{
    public function __construct(private readonly QuotePdfGenerator $pdfGenerator)
    {
    }

    public static function getEntityFqcn(): string
    {
        return Quote::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Devis')
            ->setEntityLabelInPlural('Devis')
            ->setDefaultSort(['createdAt' => 'DESC'])
            ->setSearchFields(['reference', 'firstName', 'lastName', 'email', 'phone', 'propertyAddress']);
    }

    public function configureActions(Actions $actions): Actions
    {
        $downloadPdf = Action::new('downloadPdf', 'PDF', 'fa fa-file-pdf')
            ->linkToCrudAction('downloadPdf');

        return $actions
            ->disable(Action::NEW)
            ->add(Crud::PAGE_INDEX, Action::DETAIL)
            ->add(Crud::PAGE_INDEX, $downloadPdf)
            ->add(Crud::PAGE_DETAIL, $downloadPdf);
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters
            ->add(ChoiceFilter::new('status', 'Statut')->setChoices([
                'Nouveau' => QuoteStatus::NEW->value,
                'Contacté' => QuoteStatus::CONTACTED->value,
                'Converti' => QuoteStatus::CONVERTED->value,
                'Perdu' => QuoteStatus::LOST->value,
            ]))
            ->add(ChoiceFilter::new('deliveryChannel', 'Canal')->setChoices([
                'Téléchargement PDF' => QuoteDeliveryChannel::PDF->value,
                'Envoi par e-mail' => QuoteDeliveryChannel::EMAIL->value,
            ]));
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('reference', 'Référence')->setFormTypeOption('disabled', true);
        yield DateTimeField::new('createdAt', 'Date')->setFormTypeOption('disabled', true);
        yield TextField::new('firstName', 'Prénom')->setFormTypeOption('disabled', true);
        yield TextField::new('lastName', 'Nom')->setFormTypeOption('disabled', true);
        yield EmailField::new('email', 'E-mail')->setFormTypeOption('disabled', true);
        yield TextField::new('phone', 'Téléphone')->setFormTypeOption('disabled', true);
        yield TextField::new('propertyAddress', 'Adresse du bien')->hideOnIndex()->setFormTypeOption('disabled', true);
        yield TextField::new('postalAddress', 'Adresse client')->hideOnIndex()->setFormTypeOption('disabled', true);
        yield TextField::new('projectType', 'Projet')->hideOnIndex()->setFormTypeOption('disabled', true);
        yield TextField::new('propertyType', 'Type de bien')->setFormTypeOption('disabled', true);
        yield IntegerField::new('surface', 'Surface (m²)')->hideOnIndex()->setFormTypeOption('disabled', true);
        yield TextField::new('totalTtc', 'Total TTC (€)')->setFormTypeOption('disabled', true);
        yield TextField::new('promoCode', 'Code promo')->hideOnIndex()->setFormTypeOption('disabled', true);
        yield ChoiceField::new('deliveryChannel', 'Canal')
            ->setChoices([
                'Téléchargement PDF' => QuoteDeliveryChannel::PDF,
                'Envoi par e-mail' => QuoteDeliveryChannel::EMAIL,
            ])
            ->setFormTypeOption('disabled', true);
        yield ChoiceField::new('status', 'Statut')
            ->setChoices([
                'Nouveau' => QuoteStatus::NEW,
                'Contacté' => QuoteStatus::CONTACTED,
                'Converti' => QuoteStatus::CONVERTED,
                'Perdu' => QuoteStatus::LOST,
            ])
            ->renderAsBadges([
                QuoteStatus::NEW->value => 'info',
                QuoteStatus::CONTACTED->value => 'warning',
                QuoteStatus::CONVERTED->value => 'success',
                QuoteStatus::LOST->value => 'danger',
            ]);
        yield TextareaField::new('notes', 'Notes commerciales')->hideOnIndex();
    }

    #[AdminRoute('/quote/{entityId}/download-pdf', name: 'quote_download_pdf')]
    public function downloadPdf(AdminContext $context): Response
    {
        $quote = $context->getEntity()->getInstance();
        if (!$quote instanceof Quote) {
            throw $this->createNotFoundException('Devis introuvable.');
        }

        return new Response($this->pdfGenerator->generate($quote), Response::HTTP_OK, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => sprintf('attachment; filename="devis-%s.pdf"', $quote->reference()),
        ]);
    }
}
