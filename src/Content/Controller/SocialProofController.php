<?php

declare(strict_types=1);

namespace App\Content\Controller;

use App\Order\Repository\OrderRepository;
use App\Property\Repository\PropertyRepository;
use App\Quote\Repository\QuoteRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class SocialProofController extends AbstractController
{
    public function __construct(
        private readonly OrderRepository $orders,
        private readonly PropertyRepository $properties,
        private readonly QuoteRepository $quotes,
    ) {
    }

    #[Route('/api/social-proof', name: 'api_social_proof', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $events = [];

        foreach ($this->orders->findBy([], ['createdAt' => 'DESC'], 6) as $order) {
            $customer = $order->customer();
            $property = $this->properties->findById($order->propertyId());
            if (null === $customer || null === $property) {
                continue;
            }
            $firstName = trim((string) ($customer->firstName() ?? ''));
            if ('' === $firstName) {
                $firstName = 'Un propriétaire';
            }
            $city = $property->address()->city;
            $zip = $property->address()->postalCode;
            $firstItem = $order->items()->first();
            $diagLabel = $firstItem ? $firstItem->label() : 'un pack diagnostics';

            $events[] = [
                'label' => $firstName,
                'city' => sprintf('(%s, %s)', $city, $zip),
                'action' => sprintf('vient de réserver %s', $diagLabel),
                'createdAt' => $order->createdAt()->format(\DateTimeInterface::ATOM),
            ];
        }

        foreach ($this->quotes->findBy([], ['createdAt' => 'DESC'], 4) as $quote) {
            $firstName = trim($quote->firstName());
            if ('' === $firstName) {
                continue;
            }
            $events[] = [
                'label' => $firstName,
                'city' => sprintf('(%s)', $quote->propertyAddress()),
                'action' => 'vient de demander un devis',
                'createdAt' => $quote->createdAt()->format(\DateTimeInterface::ATOM),
            ];
        }

        if (count($events) < 3) {
            $now = new \DateTimeImmutable();
            $fallbacks = [
                ['label' => 'Julien', 'city' => '(Serris, 77700)', 'action' => 'vient de réserver un diagnostic DPE', 'createdAt' => $now->modify('-2 hours')->format(\DateTimeInterface::ATOM)],
                ['label' => 'Claire', 'city' => '(Meaux, 77100)', 'action' => 'vient de demander un devis Pack Vente', 'createdAt' => $now->modify('-5 hours')->format(\DateTimeInterface::ATOM)],
                ['label' => 'Marc', 'city' => '(Bussy-Saint-Georges, 77600)', 'action' => 'vient de réserver un diagnostic Amiante', 'createdAt' => $now->modify('-1 day')->format(\DateTimeInterface::ATOM)],
                ['label' => 'Sophie', 'city' => '(Lagny-sur-Marne, 77400)', 'action' => 'vient de demander un devis DPE', 'createdAt' => $now->modify('-2 days')->format(\DateTimeInterface::ATOM)],
            ];
            $events = array_merge($events, $fallbacks);
        }

        $response = new JsonResponse(['items' => array_slice($events, 0, 8)]);
        $response->setPublic();
        $response->setMaxAge(120);

        return $response;
    }
}
