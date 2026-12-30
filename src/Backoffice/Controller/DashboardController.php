<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Backoffice\Dashboard\KpiProvider;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminDashboard;
use EasyCorp\Bundle\EasyAdminBundle\Config\Dashboard;
use EasyCorp\Bundle\EasyAdminBundle\Config\MenuItem;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractDashboardController;
use EasyCorp\Bundle\EasyAdminBundle\Router\AdminUrlGenerator;
use Symfony\Component\HttpFoundation\Response;

#[AdminDashboard(routePath: '/admin', routeName: 'admin_dashboard')]
final class DashboardController extends AbstractDashboardController
{
    public function __construct(
        private readonly KpiProvider $kpiProvider,
        private readonly AdminUrlGenerator $adminUrlGenerator,
    ) {
    }

    public function index(): Response
    {
        if (!$this->isGranted('ROLE_ADMIN')) {
            return $this->redirect(
                $this->adminUrlGenerator->setController(ArticleCrudController::class)->generateUrl(),
            );
        }

        $kpis = $this->kpiProvider->compute();

        return $this->render('backoffice/dashboard.html.twig', [
            'kpis' => $kpis,
        ]);
    }

    public function configureDashboard(): Dashboard
    {
        return Dashboard::new()
            ->setTitle('<img src="/images/logo.webp" alt="Quality\'Diag" style="height:28px;width:auto;vertical-align:middle;">')
            ->setFaviconPath('images/favicon.png')
            ->renderContentMaximized();
    }

    public function configureMenuItems(): iterable
    {
        yield MenuItem::linkToDashboard('Dashboard', 'fa fa-home')->setPermission('ROLE_ADMIN');

        yield MenuItem::section('Commercial')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(PromoLeadCrudController::class, 'Prospects (-10 %)', 'fa fa-gift')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(QuoteCrudController::class, 'Devis', 'fa fa-file-pdf')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(OrderCrudController::class, 'Commandes', 'fa fa-file-invoice')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(AppointmentCrudController::class, 'Rendez-vous', 'fa fa-calendar-check')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(PaymentCrudController::class, 'Paiements', 'fa fa-credit-card')->setPermission('ROLE_ADMIN');

        yield MenuItem::section('Catalogue & Tarification')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(DiagnosticCrudController::class, 'Diagnostics', 'fa fa-clipboard-list')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(PricingRuleCrudController::class, 'Règles tarifaires', 'fa fa-tags')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(PromoCodeCrudController::class, 'Codes promo', 'fa fa-percent')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(QualificationCrudController::class, 'Règles de qualification', 'fa fa-filter')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkToRoute('Grille tarifaire', 'fa fa-table', 'admin_bundle_prices')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkToRoute('Simuler un devis', 'fa fa-calculator', 'admin_simulator')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkToRoute('Secteurs & Déplacements', 'fa fa-map', 'admin_secteurs')->setPermission('ROLE_ADMIN');

        yield MenuItem::section('Contenu')->setPermission('ROLE_EDITOR');
        yield MenuItem::subMenu('Blog', 'fa fa-newspaper')->setSubItems([
            MenuItem::linkToUrl('Articles', 'fa fa-list', '/admin/cms/articles'),
            MenuItem::linkTo(CategoryCrudController::class, 'Catégories', 'fa fa-folder'),
            MenuItem::linkTo(TagCrudController::class, 'Tags', 'fa fa-tag'),
        ]);
        yield MenuItem::linkTo(ContentPageCrudController::class, 'Pages & Guides', 'fa fa-book-open');
        yield MenuItem::linkTo(CommuneCrudController::class, 'Pages Villes (77)', 'fa fa-city');
        yield MenuItem::linkTo(TeamMemberCrudController::class, 'Équipe & Certifications', 'fa fa-id-badge');
        yield MenuItem::linkTo(ReviewCrudController::class, 'Avis clients', 'fa fa-star');
        yield MenuItem::linkToRoute('Médiathèque', 'fa fa-images', 'cms_media_list');

        yield MenuItem::section('SEO')->setPermission('ROLE_EDITOR');
        yield MenuItem::linkToUrl('Sitemap XML', 'fa fa-sitemap', '/sitemap.xml')->setLinkTarget('_blank');

        yield MenuItem::section('Administration')->setPermission('ROLE_ADMIN');
        yield MenuItem::linkTo(UserCrudController::class, 'Utilisateurs', 'fa fa-users')->setPermission('ROLE_ADMIN');
    }
}
