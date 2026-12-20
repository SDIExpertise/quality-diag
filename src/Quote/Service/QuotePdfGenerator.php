<?php

declare(strict_types=1);

namespace App\Quote\Service;

use App\Quote\Entity\Quote;
use Dompdf\Dompdf;
use Dompdf\Options;
use Twig\Environment;

final class QuotePdfGenerator
{
    public function __construct(private readonly Environment $twig)
    {
    }

    public function generate(Quote $quote): string
    {
        $html = $this->twig->render('quote/pdf.html.twig', ['quote' => $quote]);

        $options = new Options();
        $options->set('defaultFont', 'DejaVu Sans');
        $options->set('isRemoteEnabled', false);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html, 'UTF-8');
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        return (string) $dompdf->output();
    }
}
