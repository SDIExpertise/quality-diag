<?php

declare(strict_types=1);

namespace App\Customer\Controller;

use App\Customer\Entity\Customer;
use App\Order\Repository\OrderRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/customer', name: 'customer_')]
#[IsGranted('ROLE_USER')]
final class CustomerSpaceController extends AbstractController
{
    public function __construct(
        private readonly OrderRepository $orders,
    ) {
    }

    #[Route('/espace', name: 'space', methods: ['GET'])]
    public function space(): Response
    {
        /** @var Customer $customer */
        $customer = $this->getUser();

        return $this->render('customer/space.html.twig', [
            'customer' => $customer,
            'orders' => $this->orders->findByCustomer($customer),
        ]);
    }

    #[Route('/commandes', name: 'orders', methods: ['GET'])]
    public function orders(): Response
    {
        /** @var Customer $customer */
        $customer = $this->getUser();

        return $this->render('customer/orders.html.twig', [
            'orders' => $this->orders->findByCustomer($customer),
        ]);
    }

    #[Route('/commandes/{reference}', name: 'order_detail', methods: ['GET'])]
    public function orderDetail(string $reference): Response
    {
        /** @var Customer $customer */
        $customer = $this->getUser();

        $order = $this->orders->findByReference($reference);

        if (null === $order || $order->customer()?->id()->toRfc4122() !== $customer->id()->toRfc4122()) {
            throw $this->createNotFoundException('Commande introuvable.');
        }

        return $this->render('customer/order_detail.html.twig', [
            'order' => $order,
        ]);
    }
}
