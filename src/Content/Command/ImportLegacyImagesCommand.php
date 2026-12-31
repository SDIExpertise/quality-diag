<?php

declare(strict_types=1);

namespace App\Content\Command;

use App\Content\Entity\Media;
use App\Content\Repository\MediaRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Enregistre dans cms_media les images héritées de /userfiles/image/*.
 * Idempotent : repose sur l'unicité de la colonne filename.
 * Les fichiers physiques restent dans public/userfiles/image/ — aucun déplacement.
 */
#[AsCommand(
    name: 'app:cms:import-legacy-images',
    description: 'Importe les images /userfiles/image/* dans la médiathèque CMS.'
)]
final class ImportLegacyImagesCommand extends Command
{
    private const LEGACY_DIR = 'userfiles/image';
    private const ALLOWED_MIME = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/avif' => 'avif',
        'image/gif'  => 'gif',
    ];

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly MediaRepository $repository,
        #[Autowire('%kernel.project_dir%/public')]
        private readonly string $publicDir,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $legacyDir = $this->publicDir.'/'.self::LEGACY_DIR;

        if (!is_dir($legacyDir)) {
            $io->error(sprintf('Dossier introuvable : %s', $legacyDir));

            return Command::FAILURE;
        }

        $files = array_values(array_filter(
            scandir($legacyDir) ?: [],
            static fn (string $f) => !in_array($f, ['.', '..'], true) && is_file($legacyDir.'/'.$f),
        ));

        $io->writeln(sprintf('<info>%d fichier(s) trouvé(s) dans %s</info>', count($files), self::LEGACY_DIR));

        $created = 0;
        $skipped = 0;

        foreach ($files as $filename) {
            $path = $legacyDir.'/'.$filename;
            $mime = $this->detectMime($path);

            if (!isset(self::ALLOWED_MIME[$mime])) {
                $io->writeln(sprintf('  <comment>skip</comment> %s (MIME non supporté : %s)', $filename, $mime));
                ++$skipped;
                continue;
            }

            // Clé d'idempotence : filename stocké = "legacy/" + nom brut
            $storedFilename = 'legacy/'.$filename;

            if ($this->repository->findOneBy(['filename' => $storedFilename]) !== null) {
                ++$skipped;
                continue;
            }

            $extension = self::ALLOWED_MIME[$mime];
            $size = (int) filesize($path);
            $dimensions = $this->extractDimensions($path);
            // Encode uniquement les espaces pour compatibilité avec les URLs déjà en DB
            $urlOverride = '/'.self::LEGACY_DIR.'/'.str_replace(' ', '%20', $filename);

            $media = new Media(
                filename: $storedFilename,
                originalName: $filename,
                mimeType: $mime,
                extension: $extension,
                sizeBytes: $size,
                width: $dimensions[0] ?? null,
                height: $dimensions[1] ?? null,
                uploadedBy: 'legacy-import',
            );
            $media->setUrlOverride($urlOverride);

            $this->em->persist($media);
            ++$created;
        }

        $this->em->flush();

        $io->success(sprintf('%d image(s) importée(s), %d ignorée(s).', $created, $skipped));

        return Command::SUCCESS;
    }

    private function detectMime(string $path): string
    {
        $finfo = new \finfo(\FILEINFO_MIME_TYPE);
        $mime = $finfo->file($path);

        return is_string($mime) ? $mime : 'application/octet-stream';
    }

    /** @return array{0: int, 1: int}|null */
    private function extractDimensions(string $path): ?array
    {
        $info = @getimagesize($path);
        if ($info === false) {
            return null;
        }

        return [(int) $info[0], (int) $info[1]];
    }
}
