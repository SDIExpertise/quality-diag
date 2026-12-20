<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Backoffice\Dashboard\KpiProvider;
use App\Backoffice\Controller\DiagnosticCrudController;
use App\Backoffice\Controller\OrderCrudController;
use App\Backoffice\Controller\PackageCrudController;
use App\Backoffice\Controller\PaymentCrudController;
use App\Backoffice\Controller\PricingRuleCrudController;
use App\Backoffice\Controller\QualificationCrudController;
use App\Backoffice\Controller\UserCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminDashboard;
use EasyCorp\Bundle\EasyAdminBundle\Config\Dashboard;
use EasyCorp\Bundle\EasyAdminBundle\Config\MenuItem;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractDashboardController;
use Symfony\Component\HttpFoundation\Response;

#[AdminDashboard(routePath: '/admin', routeName: 'admin_dashboard')]
final class DashboardController extends AbstractDashboardController
{
    public function __construct(
        private readonly KpiProvider $kpiProvider,
    ) {}

    public function index(): Response
    {
        $kpis = $this->kpiProvider->compute();

        return $this->render('backoffice/dashboard.html.twig', [
            'kpis' => $kpis,
        ]);
    }

    public function configureDashboard(): Dashboard
    {
        return Dashboard::new()
            ->setTitle('Quality\'Diag — Back-office')
            ->setFaviconPath('favicon.ico')
            ->renderContentMaximized();
    }

    public function configureMenuItems(): iterable
    {
        yield MenuItem::linkToDashboard('Dashboard', 'fa fa-home');
        yield MenuItem::section('Commercial');
        yield MenuItem::linkTo(QuoteCrudController::class, 'Devis', 'fa fa-file-pdf');
        yield MenuItem::linkTo(OrderCrudController::class, 'Commandes', 'fa fa-file-invoice');
        yield MenuItem::linkTo(PaymentCrudController::class, 'Paiements', 'fa fa-credit-card');
        yield MenuItem::section('Administration');
        yield MenuItem::linkTo(UserCrudController::class, 'Utilisateurs', 'fa fa-users');
        yield MenuItem::section('Catalogue & Tarification');
        yield MenuItem::linkTo(DiagnosticCrudController::class, 'Diagnostics', 'fa fa-clipboard-list');
        yield MenuItem::linkTo(PackageCrudController::class, 'Packs', 'fa fa-layer-group');
        yield MenuItem::linkTo(PricingRuleCrudController::class, 'Règles tarifaires', 'fa fa-tags');
        yield MenuItem::linkTo(PromoCodeCrudController::class, 'Codes promo', 'fa fa-percent');
        yield MenuItem::linkTo(QualificationCrudController::class, 'Règles de qualification', 'fa fa-filter');
    }
}
