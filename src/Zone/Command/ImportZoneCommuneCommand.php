<?php

declare(strict_types=1);

namespace App\Zone\Command;

use App\Zone\Entity\ZoneCommune;
use App\Zone\Repository\ZoneCommuneRepository;
use App\Zone\Service\ZoneCommuneService;
use Doctrine\ORM\EntityManagerInterface;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:zone:import',
    description: 'Importe les communes et distances routières depuis le fichier Excel Quality\'Diag.',
)]
final class ImportZoneCommuneCommand extends Command
{
    private const string DEFAULT_FILE = 'Codes Postales Quality Diag.xlsx';
    private const int HEADER_ROW = 7;
    private const int DATA_START_ROW = 8;

    public function __construct(
        private readonly ZoneCommuneRepository $communeRepo,
        private readonly ZoneCommuneService $zoneService,
        private readonly EntityManagerInterface $em,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->addOption('file', 'f', InputOption::VALUE_REQUIRED, 'Chemin vers le fichier Excel', self::DEFAULT_FILE);
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $filePath = (string) $input->getOption('file');

        if (!file_exists($filePath)) {
            $io->error("Fichier introuvable : {$filePath}");

            return Command::FAILURE;
        }

        $io->title('Import zones communes Quality\'Diag');
        $io->text("Lecture de : {$filePath}");

        $spreadsheet = IOFactory::load($filePath);
        $sheet = $spreadsheet->getSheetByName('Distances routières');

        if ($sheet === null) {
            $io->error('Onglet "Distances routières" introuvable dans le fichier.');

            return Command::FAILURE;
        }

        $maxRow = $sheet->getHighestDataRow();
        $io->text("Lignes de données : " . ($maxRow - self::HEADER_ROW));

        $created = 0;
        $updated = 0;
        $skipped = 0;

        // Utiliser data_only pour lire les valeurs calculées des formules
        $spreadsheet->getActiveSheet();

        for ($row = self::DATA_START_ROW; $row <= $maxRow; $row++) {
            // Col B = code postal, C = commune, D = departement, E = code INSEE
            $codePostal = $this->cellString($sheet, 'B', $row);
            $commune = $this->cellString($sheet, 'C', $row);

            // Ignore les lignes sans code postal valide (5 chiffres) ou sans commune
            if ($codePostal === '' || $commune === '' || !preg_match('/^\d{5}$/', $codePostal)) {
                $skipped++;
                continue;
            }

            $existing = $this->communeRepo->findOneBy(['codePostal' => $codePostal, 'commune' => $commune]);

            if ($existing === null) {
                $entity = new ZoneCommune();
                $created++;
            } else {
                $entity = $existing;
                $updated++;
            }

            $entity->codePostal = $codePostal;
            $entity->commune = $commune;
            $entity->departement = $this->cellString($sheet, 'D', $row);
            $entity->codeInsee = $this->cellStringOrNull($sheet, 'E', $row);

            // Distances km : F=Bureau, G=André, H=Lucas, I=Sébastien
            $entity->bureauSerrisKm = $this->cellFloat($sheet, 'F', $row);
            $entity->andreKm = $this->cellFloat($sheet, 'G', $row);
            $entity->lucasKm = $this->cellFloat($sheet, 'H', $row);
            $entity->sebastienKm = $this->cellFloat($sheet, 'I', $row);

            // Durées min : L=Bureau, M=André, N=Lucas, O=Sébastien
            $entity->bureauSerrisMin = $this->cellInt($sheet, 'L', $row);
            $entity->andreMin = $this->cellInt($sheet, 'M', $row);
            $entity->lucasMin = $this->cellInt($sheet, 'N', $row);
            $entity->sebastienMin = $this->cellInt($sheet, 'O', $row);

            // Coordonnées : P=latitude, Q=longitude
            $entity->latitude = $this->cellFloat($sheet, 'P', $row);
            $entity->longitude = $this->cellFloat($sheet, 'Q', $row);

            $entity->updatedAt = new \DateTimeImmutable();

            $this->em->persist($entity);

            if (($row - self::DATA_START_ROW + 1) % 50 === 0) {
                $this->em->flush();
            }
        }

        $this->em->flush();

        $io->success("Import terminé : {$created} créées, {$updated} mises à jour, {$skipped} ignorées.");

        $io->text('Recalcul des statuts de zone...');
        $this->zoneService->recalculateAllStatuses();

        $io->success('Statuts recalculés. Import complet.');

        return Command::SUCCESS;
    }

    private function cellString(\PhpOffice\PhpSpreadsheet\Worksheet\Worksheet $sheet, string $col, int $row): string
    {
        $value = $sheet->getCell("{$col}{$row}")->getCalculatedValue();
        $str = trim((string) ($value ?? ''));

        return \Normalizer::normalize($str, \Normalizer::NFC) ?: $str;
    }

    private function cellStringOrNull(\PhpOffice\PhpSpreadsheet\Worksheet\Worksheet $sheet, string $col, int $row): ?string
    {
        $v = $this->cellString($sheet, $col, $row);

        return $v !== '' ? $v : null;
    }

    private function cellFloat(\PhpOffice\PhpSpreadsheet\Worksheet\Worksheet $sheet, string $col, int $row): ?float
    {
        $value = $sheet->getCell("{$col}{$row}")->getCalculatedValue();
        if ($value === null || $value === '') {
            return null;
        }

        return (float) $value;
    }

    private function cellInt(\PhpOffice\PhpSpreadsheet\Worksheet\Worksheet $sheet, string $col, int $row): ?int
    {
        $value = $sheet->getCell("{$col}{$row}")->getCalculatedValue();
        if ($value === null || $value === '') {
            return null;
        }

        return (int) round((float) $value);
    }
}
