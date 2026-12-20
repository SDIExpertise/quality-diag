<?php

declare(strict_types=1);

namespace App\Package\Controller;

use App\Package\Repository\DiagnosticPackageRepository;
use App\Project\Enum\ProjectType;
use App\Shared\Clock\ClockInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Uid\Ulid;

#[Route('/packs', name: 'package_')]
final class PackageCatalogController extends AbstractController
{
    public function __construct(
        private readonly DiagnosticPackageRepository $packageRepo,
        private readonly ClockInterface $clock,
    ) {}

    #[Route('', name: 'index', methods: ['GET'])]
    public function index(): Response
    {
        $at = $this->clock->now();
        $packages = $this->packageRepo->findActiveAll($at);

        // Group by project type
        $byType = [];
        foreach (ProjectType::cases() as $type) {
            $byType[$type->value] = ['label' => $type->label(), 'items' => []];
        }
        foreach ($packages as $p) {
            $byType[$p->projectType()->value]['items'][] = $p;
        }
        $byType = array_filter($byType, fn (array $g) => [] !== $g['items']);

        return $this->render('package/index.html.twig', [
            'byType' => $byType,
        ]);
    }

    #[Route('/{id}', name: 'fiche', methods: ['GET'])]
    public function fiche(string $id): Response
    {
        try {
            $ulid = Ulid::fromString($id);
        } catch (\InvalidArgumentException) {
            throw $this->createNotFoundException('Pack introuvable.');
        }

        $package = $this->packageRepo->find($ulid);
        if (null === $package || !$package->isActive()) {
            throw $this->createNotFoundException('Pack introuvable.');
        }

        return $this->render('package/fiche.html.twig', [
            'package' => $package,
        ]);
    }
}
