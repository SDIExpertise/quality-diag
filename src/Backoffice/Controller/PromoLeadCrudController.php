<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Customer\Repository\CustomerRepository;
use App\Order\Repository\OrderRepository;
use App\Quote\Entity\PromoLead;
use App\Quote\Repository\PromoLeadRepository;
use App\Quote\Repository\QuoteRepository;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminRoute;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/**
 * Back-office Prospects Cadeau (-10 %) avec suivi automatique de conversion (Commandé / Devis fait / À relancer) + Export CSV.
 */
#[IsGranted('ROLE_ADMIN')]
final class PromoLeadCrudController extends AbstractCrudController
{
    /** @var array<string, string> */
    private array $conversionCache = [];

    public function __construct(
        private readonly PromoLeadRepository $leads,
        private readonly CustomerRepository $customers,
        private readonly OrderRepository $orders,
        private readonly QuoteRepository $quotes,
    ) {
    }

    public static function getEntityFqcn(): string
    {
        return PromoLead::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Prospect (-10 %)')
            ->setEntityLabelInPlural('Prospects Cadeau (-10 %)')
            ->setDefaultSort(['createdAt' => 'DESC'])
            ->setSearchFields(['email', 'phone', 'projectType', 'propertyType']);
    }

    public function configureFields(string $pageName): iterable
    {
        yield TextField::new('email', 'E-mail');
        yield TextField::new('phone', 'Téléphone')
            ->formatValue(static fn (?string $v) => $v ?: '—');
        yield TextField::new('projectType', 'Projet');
        yield TextField::new('propertyType', 'Type de bien');
        yield TextField::new('promoCode', 'Code offert');
        yield TextField::new('conversionCol', 'Conversion')->setVirtual(true)->setValue('')->renderAsHtml()->setSortable(false)
            ->formatValue(fn ($v, PromoLead $l) => $this->renderConversionBadge($l->email()));
        yield DateTimeField::new('createdAt', 'Date')->setFormat('dd/MM/yyyy HH:mm');
    }

    public function configureActions(Actions $actions): Actions
    {
        $exportCsv = Action::new('exportCsv', 'Export CSV', 'fa fa-file-csv')
            ->linkToCrudAction('exportCsv')
            ->createAsGlobalAction()
            ->setCssClass('btn btn-secondary');

        return $actions
            ->add(Crud::PAGE_INDEX, $exportCsv)
            ->disable(Action::NEW, Action::EDIT);
    }

    #[AdminRoute('/promo-lead/export-csv', name: 'promo_lead_export_csv')]
    public function exportCsv(): Response
    {
        $leads = $this->leads->findBy([], ['createdAt' => 'DESC']);

        $response = new StreamedResponse(function () use ($leads): void {
            $out = fopen('php://output', 'w');
            if (false === $out) {
                return;
            }
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Date', 'E-mail', 'Téléphone', 'Projet', 'Type de bien', 'Code offert', 'Conversion'], ';');
            foreach ($leads as $l) {
                fputcsv($out, [
                    $l->createdAt()->format('d/m/Y H:i'),
                    $l->email(),
                    $l->phone() ?? '',
                    $l->projectType(),
                    $l->propertyType(),
                    $l->promoCode(),
                    $this->conversionStatus($l->email()),
                ], ';');
            }
            fclose($out);
        });

        $response->headers->set('Content-Type', 'text/csv; charset=UTF-8');
        $response->headers->set('Content-Disposition', sprintf('attachment; filename="prospects-bienvenue-%s.csv"', date('Ymd-His')));

        return $response;
    }

    private function conversionStatus(string $email): string
    {
        $key = strtolower(trim($email));
        if (isset($this->conversionCache[$key])) {
            return $this->conversionCache[$key];
        }

        $customer = $this->customers->findOneByEmail($key);
        if (null !== $customer && null !== $this->orders->findOneBy(['customer' => $customer])) {
            return $this->conversionCache[$key] = 'Commandé';
        }
        if (null !== $this->quotes->findOneBy(['email' => $key])) {
            return $this->conversionCache[$key] = 'Devis fait';
        }

        return $this->conversionCache[$key] = 'À relancer';
    }

    private function renderConversionBadge(string $email): string
    {
        return match ($this->conversionStatus($email)) {
            'Commandé' => '<span class="badge badge-success">Commandé</span>',
            'Devis fait' => '<span class="badge badge-warning">Devis fait</span>',
            default => '<span class="badge badge-secondary">À relancer</span>',
        };
    }
}
