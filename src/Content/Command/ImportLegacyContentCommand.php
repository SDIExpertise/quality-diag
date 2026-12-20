<?php

declare(strict_types=1);

namespace App\Content\Command;

use App\Content\Entity\Article;
use App\Content\Entity\Commune;
use App\Content\Entity\ContentPage;
use App\Content\Entity\Review;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Importe (idempotent, clé = legacy_id) le contenu de l'ancien site depuis data/legacy/*.json.
 * Les JSON sont générés par `bin/extract_legacy.py` à partir du dump MySQL.
 */
#[AsCommand(name: 'app:legacy:import', description: "Importe articles, pages, communes et avis de l'ancien site.")]
final class ImportLegacyContentCommand extends Command
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        #[Autowire('%kernel.project_dir%/data/legacy')]
        private readonly string $dataDir,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        foreach ([
            'articles' => $this->importArticles(...),
            'pages' => $this->importPages(...),
            'communes' => $this->importCommunes(...),
            'reviews' => $this->importReviews(...),
        ] as $name => $import) {
            $rows = $this->read($name);
            [$created, $updated] = $import($rows);
            $this->em->flush();
            $this->em->clear();
            $io->writeln(sprintf('%-9s %d créés, %d mis à jour', $name, $created, $updated));
        }

        $io->success('Import terminé.');

        return Command::SUCCESS;
    }

    /** @return list<array<string, mixed>> */
    private function read(string $name): array
    {
        $file = sprintf('%s/%s.json', $this->dataDir, $name);
        if (!is_file($file)) {
            throw new \RuntimeException(sprintf('Fichier introuvable : %s', $file));
        }

        return json_decode((string) file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
    }

    /** @param list<array<string, mixed>> $rows @return array{int, int} */
    private function importArticles(array $rows): array
    {
        $repo = $this->em->getRepository(Article::class);
        [$c, $u] = [0, 0];
        foreach ($rows as $r) {
            $at = new \DateTimeImmutable($r['publishedAt']);
            $e = $repo->findOneBy(['legacyId' => $r['legacyId']]);
            if ($e instanceof Article) {
                $e->update($r['slug'], $r['title'], $r['body'], $r['cover'], $at, $r['published']);
                ++$u;
            } else {
                $this->em->persist(new Article($r['legacyId'], $r['slug'], $r['title'], $r['body'], $r['cover'], $at, $r['published']));
                ++$c;
            }
        }

        return [$c, $u];
    }

    /** @param list<array<string, mixed>> $rows @return array{int, int} */
    private function importPages(array $rows): array
    {
        $repo = $this->em->getRepository(ContentPage::class);
        [$c, $u] = [0, 0];
        foreach ($rows as $r) {
            $e = $repo->findOneBy(['legacyId' => $r['legacyId']]);
            if ($e instanceof ContentPage) {
                $e->update($r['slug'], $r['title'], $r['body'], $r['metaDescription'], $r['menu']);
                ++$u;
            } else {
                $this->em->persist(new ContentPage($r['legacyId'], $r['slug'], $r['title'], $r['body'], $r['metaDescription'], $r['menu']));
                ++$c;
            }
        }

        return [$c, $u];
    }

    /** @param list<array<string, mixed>> $rows @return array{int, int} */
    private function importCommunes(array $rows): array
    {
        $repo = $this->em->getRepository(Commune::class);
        [$c, $u] = [0, 0];
        $seen = [];
        foreach ($rows as $r) {
            if (isset($seen[$r['slug']])) {
                continue;
            }
            $seen[$r['slug']] = true;
            $lat = null !== $r['lat'] ? (float) $r['lat'] : null;
            $lng = null !== $r['lng'] ? (float) $r['lng'] : null;
            $e = $repo->findOneBy(['legacyId' => $r['legacyId']]) ?? $repo->findOneBy(['slug' => $r['slug']]);
            if ($e instanceof Commune) {
                $e->update($r['slug'], $r['name'], $r['postalCode'], $r['description'], $lat, $lng, $r['metaDescription']);
                ++$u;
            } else {
                $this->em->persist(new Commune($r['legacyId'], $r['slug'], $r['name'], $r['postalCode'], $r['description'], $lat, $lng, $r['metaDescription']));
                ++$c;
            }
        }

        return [$c, $u];
    }

    /** @param list<array<string, mixed>> $rows @return array{int, int} */
    private function importReviews(array $rows): array
    {
        $repo = $this->em->getRepository(Review::class);
        [$c, $u] = [0, 0];
        foreach ($rows as $r) {
            $on = new \DateTimeImmutable($r['date']);
            $e = $repo->findOneBy(['legacyId' => $r['legacyId']]);
            if ($e instanceof Review) {
                $e->update($r['author'], (int) $r['rating'], $r['comment'], $on);
                ++$u;
            } else {
                $this->em->persist(new Review($r['legacyId'], $r['author'], (int) $r['rating'], $r['comment'], $on, 'Livre d\'or'));
                ++$c;
            }
        }

        return [$c, $u];
    }
}
