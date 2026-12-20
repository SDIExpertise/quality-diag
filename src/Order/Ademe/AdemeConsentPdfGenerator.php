<?php

declare(strict_types=1);

namespace App\Order\Ademe;

use App\Order\Entity\Order;
use App\Property\Repository\PropertyRepository;
use Dompdf\Dompdf;
use Dompdf\Options;
use Twig\Environment;

/**
 * Génère le formulaire réglementaire de consentement ADEME (DPE / Audit) en PDF A4
 * avec cases cochées en CSS et bloc de signature électronique horodatée.
 */
final class AdemeConsentPdfGenerator
{
    public function __construct(
        private readonly Environment $twig,
        private readonly ?PropertyRepository $properties = null,
    ) {
    }

    public function render(Order $order): string
    {
        $property = $this->properties?->findById($order->propertyId());

        $html = $this->twig->render('ademe/consent_document.html.twig', [
            'order' => $order,
            'property' => $property,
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
        return sprintf('Consentement_ADEME_%s.pdf', $order->reference());
    }
}
