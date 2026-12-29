<?php

declare(strict_types=1);

namespace App\Content\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/professionnels', name: 'content_pro_')]
final class ProfessionalController extends AbstractController
{
    private const PROFILES = [
        'agences-immobilieres' => [
            'name'       => 'Agences immobilières',
            'need'       => 'Transactionnel',
            'tagline'    => 'Des dossiers DDT complets, livrés dans les délais vendeurs',
            'intro'      => "En vente comme en location, les agences immobilières ont besoin de diagnostics fiables, transmis rapidement et conformes aux exigences des notaires et des plateformes. Quality'Diag propose un service dédié : facturation directe, remise des rapports par e-mail dans les 48 h, et espace client pour suivre chaque dossier.",
            'advantages' => [
                'Délais maîtrisés — rapport remis sous 24 à 48 h',
                'Facturation directe à l\'agence',
                'Espace client pour suivre tous vos dossiers',
                'Interlocuteur dédié pour vos plannings',
            ],
            'diagnostics' => [
                ['name' => 'DPE', 'slug' => 'dpe', 'hint' => 'Vente & location'],
                ['name' => 'Amiante', 'slug' => 'amiante-vente', 'hint' => 'Avant 1997'],
                ['name' => 'Plomb (CREP)', 'slug' => 'plomb-crep', 'hint' => 'Avant 1949'],
                ['name' => 'Électricité', 'slug' => 'electricite', 'hint' => '> 15 ans'],
                ['name' => 'Gaz', 'slug' => 'gaz', 'hint' => '> 15 ans'],
                ['name' => 'Termites', 'slug' => 'termites', 'hint' => 'Zones réglementées'],
                ['name' => 'ERP', 'slug' => 'erp', 'hint' => 'Risques & pollutions'],
                ['name' => 'Loi Carrez', 'slug' => 'loi-carrez', 'hint' => 'Mesurage vente'],
                ['name' => 'Loi Boutin', 'slug' => 'loi-boutin', 'hint' => 'Surface location'],
            ],
            'cta_label'   => 'Démarrer un dossier vente',
            'cta_project' => 'vente',
        ],
        'syndics-copropriete' => [
            'name'       => 'Syndics de copropriété',
            'need'       => 'Copropriété',
            'tagline'    => 'DTG, PPT et obligations réglementaires de la copropriété',
            'intro'      => "La réglementation impose aux copropriétés de plus de 15 ans un Diagnostic Technique Global (DTG) et un Plan Pluriannuel de Travaux (PPT). Quality'Diag réalise ces diagnostics complexes et remet des rapports conformes aux exigences de l'assemblée générale et du Registre National des Copropriétés.",
            'advantages' => [
                'DTG et PPT réglementaires (copropriétés > 15 ans)',
                'Rapports conformes pour l\'assemblée générale',
                'Registre National des Copropriétés (RNC) compatible',
                'Intervention sur parties communes et privatives',
            ],
            'diagnostics' => [
                ['name' => 'DTG', 'slug' => 'dtg', 'hint' => 'État global du bâtiment'],
                ['name' => 'PPT', 'slug' => 'ppt', 'hint' => 'Plan pluriannuel de travaux'],
                ['name' => 'Amiante avant travaux', 'slug' => 'amiante-avant-travaux', 'hint' => 'Parties communes'],
                ['name' => 'ERP', 'slug' => 'erp', 'hint' => 'Risques & pollutions'],
            ],
            'cta_label'   => 'Demander un devis DTG / PPT',
            'cta_project' => null,
        ],
        'bailleurs-sociaux' => [
            'name'       => 'Bailleurs sociaux',
            'need'       => 'Locatif',
            'tagline'    => 'Conformité locative sur l\'ensemble de votre parc',
            'intro'      => "Les bailleurs sociaux gèrent des volumes importants de biens en location et doivent maintenir la conformité réglementaire de chaque logement. Quality'Diag propose un protocole adapté aux obligations de mise en location : DPE, plomb, amiante, électricité, gaz et surface habitable, avec remise centralisée des rapports.",
            'advantages' => [
                'Protocole volume — dossiers groupés par immeuble',
                'Suivi centralisé des échéances réglementaires',
                'Conformité DPE et obligation de rénovation énergétique',
                'Rapports compatibles avec vos outils de gestion',
            ],
            'diagnostics' => [
                ['name' => 'DPE', 'slug' => 'dpe', 'hint' => 'Obligation location'],
                ['name' => 'Plomb (CREP)', 'slug' => 'plomb-crep', 'hint' => 'Avant 1949'],
                ['name' => 'Amiante', 'slug' => 'amiante-vente', 'hint' => 'Parties privatives'],
                ['name' => 'Électricité', 'slug' => 'electricite', 'hint' => '> 15 ans'],
                ['name' => 'Gaz', 'slug' => 'gaz', 'hint' => '> 15 ans'],
                ['name' => 'Loi Boutin', 'slug' => 'loi-boutin', 'hint' => 'Surface habitable'],
                ['name' => 'ERP', 'slug' => 'erp', 'hint' => 'Risques & pollutions'],
            ],
            'cta_label'   => 'Démarrer un dossier location',
            'cta_project' => 'location',
        ],
        'gestionnaires-patrimoine' => [
            'name'       => 'Gestionnaires de patrimoine',
            'need'       => 'Multi-projets',
            'tagline'    => 'Un interlocuteur unique pour l\'ensemble de votre parc immobilier',
            'intro'      => "Les gestionnaires de patrimoine pilotent simultanément des biens en vente, en location et en rénovation. Quality'Diag s'adapte à cette diversité : un compte centralisé, des diagnostics adaptés à chaque opération, et un historique complet de vos dossiers accessibles depuis votre espace client.",
            'advantages' => [
                'Compte centralisé — tous vos dossiers au même endroit',
                'Diagnostics vente, location et rénovation',
                'Audit énergétique pour optimiser vos actifs',
                'Historique et archivage des rapports',
            ],
            'diagnostics' => [
                ['name' => 'DPE', 'slug' => 'dpe', 'hint' => 'Vente & location'],
                ['name' => 'Audit énergétique', 'slug' => 'audit-energetique', 'hint' => 'Optimisation actifs'],
                ['name' => 'Loi Carrez', 'slug' => 'loi-carrez', 'hint' => 'Mesurage vente'],
                ['name' => 'Plomb (CREP)', 'slug' => 'plomb-crep', 'hint' => 'Avant 1949'],
                ['name' => 'DTG', 'slug' => 'dtg', 'hint' => 'Copropriétés'],
                ['name' => 'Amiante avant travaux', 'slug' => 'amiante-avant-travaux', 'hint' => 'Rénovation'],
            ],
            'cta_label'   => 'Prendre contact',
            'cta_project' => null,
        ],
        'collectivites' => [
            'name'       => 'Collectivités',
            'need'       => 'Patrimoine public',
            'tagline'    => 'Expertise sur bâtiments publics et patrimoine communal',
            'intro'      => "Les collectivités territoriales sont soumises aux mêmes obligations réglementaires que les propriétaires privés pour leur patrimoine bâti : diagnostics amiante, plomb, DTG et ERP. Quality'Diag intervient sur les équipements publics, les logements communaux et les bâtiments administratifs avec des rapports adaptés aux marchés publics.",
            'advantages' => [
                'Diagnostics compatibles marchés publics',
                'Intervention sur équipements scolaires, sportifs, administratifs',
                'Rapports conformes aux obligations de la loi Elan',
                'Devis sur mesure selon le volume du parc',
            ],
            'diagnostics' => [
                ['name' => 'Amiante avant travaux', 'slug' => 'amiante-avant-travaux', 'hint' => 'Bâtiments publics'],
                ['name' => 'ERP', 'slug' => 'erp', 'hint' => 'Risques & pollutions'],
                ['name' => 'DTG', 'slug' => 'dtg', 'hint' => 'Patrimoine communal'],
                ['name' => 'PPT', 'slug' => 'ppt', 'hint' => 'Planification travaux'],
                ['name' => 'DPE', 'slug' => 'dpe', 'hint' => 'Réglementation énergie'],
            ],
            'cta_label'   => 'Prendre contact',
            'cta_project' => null,
        ],
        'entreprises-btp' => [
            'name'       => 'Entreprises du BTP',
            'need'       => 'Avant travaux',
            'tagline'    => 'Levée des obstacles réglementaires avant chantier',
            'intro'      => "Avant tout chantier de rénovation ou de démolition, la réglementation impose de localiser l'amiante et le plomb dans les matériaux susceptibles d'être perturbés. Quality'Diag réalise les repérages amiante avant travaux et les diagnostics plomb nécessaires à la protection des ouvriers et à la conformité du plan de retrait.",
            'advantages' => [
                'Repérage amiante avant travaux (norme NF X46-020)',
                'Rapport conforme SSCT et plan de retrait',
                'Délais adaptés à vos plannings chantier',
                'Diagnostics avant démolition complète',
            ],
            'diagnostics' => [
                ['name' => 'Amiante avant travaux', 'slug' => 'amiante-avant-travaux', 'hint' => 'Norme NF X46-020'],
                ['name' => 'Plomb (CREP)', 'slug' => 'plomb-crep', 'hint' => 'Avant démolition'],
                ['name' => 'DTG', 'slug' => 'dtg', 'hint' => 'État global avant rénov.'],
                ['name' => 'DPE', 'slug' => 'dpe', 'hint' => 'Rénovation énergétique'],
            ],
            'cta_label'   => 'Démarrer un dossier travaux',
            'cta_project' => 'renovation',
        ],
    ];

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): Response
    {
        return $this->render('content/pro_index.html.twig', [
            'profiles' => self::PROFILES,
        ]);
    }

    #[Route('/{slug}', name: 'show', methods: ['GET'])]
    public function show(string $slug): Response
    {
        $profile = self::PROFILES[$slug] ?? null;
        if (null === $profile) {
            throw $this->createNotFoundException(sprintf('Profil professionnel "%s" introuvable.', $slug));
        }

        return $this->render('content/pro_show.html.twig', [
            'slug'    => $slug,
            'profile' => $profile,
        ]);
    }
}
