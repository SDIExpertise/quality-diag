<?php

declare(strict_types=1);

namespace App\Content\Command;

use App\Content\Entity\Article;
use App\Content\Entity\Category;
use App\Content\Entity\Tag;
use App\Content\Repository\ArticleRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

/**
 * Crée les catégories et tags des 59 articles legacy et les associe.
 * Idempotent : repose sur les slugs uniques de Category et Tag.
 * Efface d'abord les associations existantes sur les articles concernés.
 */
#[AsCommand(
    name: 'app:cms:seed-legacy-taxonomy',
    description: 'Crée catégories & tags des articles legacy et les associe.'
)]
final class SeedLegacyTaxonomyCommand extends Command
{
    // ── Taxonomie ────────────────────────────────────────────────────
    // [slug => name]
    private const CATEGORIES = [
        'dpe'                    => 'DPE',
        'renovation-energetique' => 'Rénovation énergétique',
        'audit-energetique'      => 'Audit énergétique',
        'amiante'                => 'Amiante',
        'marche-immobilier'      => 'Marché immobilier',
        'copropriete'            => 'Copropriété',
        'diagnostic-immobilier'  => 'Diagnostic immobilier',
        'qualite-de-lair'        => 'Qualité de l\'air',
    ];

    private const TAGS = [
        'passoires-thermiques'  => 'Passoires thermiques',
        'maprimerenov'          => 'MaPrimeRénov',
        'france-renov'          => 'France Rénov',
        'location'              => 'Location',
        'vente-immobiliere'     => 'Vente immobilière',
        'reglementation'        => 'Réglementation',
        'financement'           => 'Financement',
        'copropriete-tag'       => 'Copropriété',
        'travaux'               => 'Travaux',
        'sante'                 => 'Santé',
    ];

    /**
     * legacyId => [categorySlug, [tagSlugs…]]
     * @var array<int, array{0: string, 1: list<string>}>
     */
    private const MAP = [
         3 => ['renovation-energetique', ['france-renov', 'financement']],
         4 => ['dpe',                    ['reglementation', 'vente-immobiliere']],
         5 => ['amiante',               ['reglementation', 'travaux']],
         6 => ['marche-immobilier',     ['location', 'financement']],
         7 => ['audit-energetique',     ['reglementation']],
         9 => ['marche-immobilier',     ['location', 'reglementation']],
        10 => ['amiante',               ['location', 'reglementation']],
        11 => ['dpe',                   ['passoires-thermiques', 'reglementation']],
        12 => ['marche-immobilier',     ['financement', 'vente-immobiliere']],
        13 => ['marche-immobilier',     ['location', 'reglementation']],
        14 => ['amiante',               ['sante']],
        15 => ['diagnostic-immobilier', ['reglementation', 'vente-immobiliere']],
        16 => ['renovation-energetique',['passoires-thermiques', 'travaux']],
        17 => ['renovation-energetique',['travaux', 'financement']],
        18 => ['marche-immobilier',     ['vente-immobiliere']],
        19 => ['copropriete',           ['reglementation', 'location']],
        20 => ['renovation-energetique',['travaux', 'reglementation']],
        21 => ['dpe',                   ['reglementation', 'location', 'vente-immobiliere']],
        22 => ['dpe',                   ['passoires-thermiques', 'location', 'reglementation']],
        23 => ['marche-immobilier',     ['vente-immobiliere']],
        24 => ['dpe',                   ['reglementation']],
        25 => ['marche-immobilier',     ['financement', 'vente-immobiliere']],
        26 => ['marche-immobilier',     ['vente-immobiliere']],
        27 => ['renovation-energetique',['passoires-thermiques', 'maprimerenov', 'travaux']],
        28 => ['copropriete',           ['travaux', 'financement']],
        29 => ['diagnostic-immobilier', ['vente-immobiliere', 'reglementation']],
        30 => ['marche-immobilier',     ['vente-immobiliere', 'reglementation']],
        31 => ['audit-energetique',     ['reglementation', 'travaux']],
        32 => ['qualite-de-lair',       ['sante', 'reglementation']],
        33 => ['audit-energetique',     ['reglementation', 'vente-immobiliere']],
        34 => ['dpe',                   ['reglementation']],
        35 => ['diagnostic-immobilier', ['reglementation', 'vente-immobiliere']],
        36 => ['renovation-energetique',['maprimerenov', 'financement', 'travaux']],
        37 => ['marche-immobilier',     ['location', 'reglementation']],
        38 => ['renovation-energetique',['location', 'maprimerenov']],
        39 => ['renovation-energetique',['passoires-thermiques', 'financement']],
        40 => ['renovation-energetique',['reglementation', 'financement']],
        41 => ['copropriete',           ['reglementation', 'travaux']],
        42 => ['renovation-energetique',['financement', 'passoires-thermiques']],
        43 => ['renovation-energetique',['passoires-thermiques', 'location']],
        44 => ['diagnostic-immobilier', ['reglementation', 'dpe']],
        45 => ['dpe',                   ['reglementation']],
        46 => ['dpe',                   ['reglementation']],
        47 => ['dpe',                   ['passoires-thermiques', 'location', 'reglementation']],
        48 => ['amiante',               ['sante', 'travaux']],
        49 => ['dpe',                   ['reglementation']],
        50 => ['qualite-de-lair',       ['sante', 'reglementation']],
        51 => ['dpe',                   ['reglementation']],
        52 => ['renovation-energetique',['financement', 'travaux']],
        53 => ['renovation-energetique',['financement']],
        54 => ['renovation-energetique',['maprimerenov', 'travaux', 'financement']],
        55 => ['amiante',               ['sante']],
        56 => ['amiante',               ['sante', 'reglementation']],
        57 => ['renovation-energetique',['financement', 'passoires-thermiques']],
        58 => ['diagnostic-immobilier', ['reglementation', 'copropriete-tag']],
        59 => ['audit-energetique',     ['reglementation']],
        60 => ['renovation-energetique',['travaux', 'reglementation']],
        61 => ['diagnostic-immobilier', ['reglementation']],
        62 => ['renovation-energetique',['travaux', 'reglementation', 'financement']],
    ];

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly ArticleRepository $articles,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        // 1. Upsert categories
        $categories = [];
        foreach (self::CATEGORIES as $slug => $name) {
            $cat = $this->em->getRepository(Category::class)->findOneBy(['slug' => $slug]);
            if (!$cat instanceof Category) {
                $cat = new Category($name, $slug);
                $this->em->persist($cat);
            } else {
                $cat->setName($name);
            }
            $categories[$slug] = $cat;
        }
        $this->em->flush();
        $io->writeln(sprintf('<info>%d catégorie(s) créées/mises à jour.</info>', count($categories)));

        // 2. Upsert tags
        $tags = [];
        foreach (self::TAGS as $slug => $name) {
            $tag = $this->em->getRepository(Tag::class)->findOneBy(['slug' => $slug]);
            if (!$tag instanceof Tag) {
                $tag = new Tag($name, $slug);
                $this->em->persist($tag);
            } else {
                $tag->setName($name);
            }
            $tags[$slug] = $tag;
        }
        $this->em->flush();
        $io->writeln(sprintf('<info>%d tag(s) créés/mis à jour.</info>', count($tags)));

        // 3. Associate articles
        $linked = 0;
        $missing = 0;
        foreach (self::MAP as $legacyId => [$catSlug, $tagSlugs]) {
            $article = $this->articles->findOneBy(['legacyId' => $legacyId]);
            if (!$article instanceof Article) {
                $io->writeln(sprintf('  <comment>skip</comment> legacyId=%d (article introuvable)', $legacyId));
                ++$missing;
                continue;
            }

            // Category
            $article->setCategory($categories[$catSlug]);

            // Tags : reset + reassign
            foreach ($article->tags()->toArray() as $t) {
                $article->removeTag($t);
            }
            foreach ($tagSlugs as $tagSlug) {
                if (isset($tags[$tagSlug])) {
                    $article->addTag($tags[$tagSlug]);
                }
            }

            ++$linked;
        }

        $this->em->flush();

        $io->success(sprintf('%d article(s) associé(s), %d introuvable(s).', $linked, $missing));

        return Command::SUCCESS;
    }
}
