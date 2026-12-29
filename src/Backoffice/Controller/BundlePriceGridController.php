<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Pricing\Repository\BundlePriceGridRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class BundlePriceGridController extends AbstractController
{
    public function __construct(
        private readonly BundlePriceGridRepository $grids,
        private readonly EntityManagerInterface $em,
    ) {}

    #[Route('/admin/bundle-prices', name: 'admin_bundle_prices', methods: ['GET', 'POST'])]
    public function __invoke(Request $request): Response
    {
        $rows = $this->grids->findAllIndexed();

        if ($request->isMethod('POST')) {
            $data = $request->request->all('grid');

            foreach ($data as $gridKey => $rawPrices) {
                $row = $rows[$gridKey] ?? null;
                if (null === $row) {
                    continue;
                }

                $prices = [];
                for ($i = 1; $i <= 7; $i++) {
                    $val = (int) ($rawPrices[(string) $i] ?? 0);
                    $prices[] = max(0, $val);
                }

                $row->update($row->label(), $prices);
            }

            $this->em->flush();
            $this->addFlash('success', 'Grille tarifaire mise à jour.');

            return $this->redirectToRoute('admin_bundle_prices');
        }

        return $this->render('backoffice/bundle_prices.html.twig', [
            'rows' => $rows,
        ]);
    }
}
