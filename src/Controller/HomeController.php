<?php

declare(strict_types=1);

namespace App\Controller;

use App\Shared\Clock\ClockInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class HomeController extends AbstractController
{
    #[Route('/', name: 'app_home', methods: ['GET'])]
    public function index(ClockInterface $clock): Response
    {
        return $this->render('home/index.html.twig', [
            'now' => $clock->now(),
        ]);
    }
}
