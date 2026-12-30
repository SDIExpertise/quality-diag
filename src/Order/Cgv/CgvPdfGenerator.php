<?php

declare(strict_types=1);

namespace App\Order\Cgv;

use App\Order\Entity\Order;
use Dompdf\Dompdf;
use Dompdf\Options;
use Twig\Environment;

/**
 * Génère les CGV en PDF A4 pour être jointes à l'e-mail de confirmation de commande.
 */
final class CgvPdfGenerator
{
    public function __construct(
        private readonly Environment $twig,
    ) {
    }

    public function render(Order $order): string
    {
        $html = $this->twig->render('order/cgv_pdf.html.twig', [
            'order'   => $order,
            'version' => CgvVersion::CURRENT,
        ]);

        $options = new Options();
        $options->set('defaultFont', 'DejaVu Sans');
        $options->set('isRemoteEnabled', false);

        $dompdf = new Dompdf($options);
        $dompdf->loadHtml($html, 'UTF-8');
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        return (string) $dompdf->output();
    }

    public function filename(): string
    {
        return sprintf('CGV_%s.pdf', CgvVersion::CURRENT);
    }
}
