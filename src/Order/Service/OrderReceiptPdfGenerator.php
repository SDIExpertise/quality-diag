<?php

declare(strict_types=1);

namespace App\Order\Service;

use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Property\Repository\PropertyRepository;
use Dompdf\Dompdf;
use Dompdf\Options;
use Twig\Environment;

final class OrderReceiptPdfGenerator
{
    public function __construct(
        private readonly Environment $twig,
        private readonly ?PropertyRepository $properties = null,
    ) {
    }

    public function render(Order $order): string
    {
        $property = $this->properties?->findById($order->propertyId());

        $html = $this->twig->render('order/receipt_pdf.html.twig', [
            'order' => $order,
            'property' => $property,
            'isPaid' => OrderPaymentStatus::PAID === $order->paymentStatus(),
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

    public function filename(Order $order): string
    {
        return OrderPaymentStatus::PAID === $order->paymentStatus()
            ? sprintf('Facture_%s.pdf', $order->reference())
            : sprintf('Bon_de_commande_%s.pdf', $order->reference());
    }
}
