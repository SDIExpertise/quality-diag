<?php

declare(strict_types=1);

namespace App\Quote\Controller;

use App\Checkout\Service\CheckoutResumeService;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Package\Repository\DiagnosticPackageItemRepository;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Pricing\Calculator\BundlePriceCalculator;
use App\Pricing\Calculator\LiveQuoteCalculator;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Pricing\Enum\PriceStatus;
use App\Pricing\Repository\PromoCodeRepository;
use App\Project\Repository\ProjectRepository;
use App\Property\Enum\PropertyType;
use App\Property\Repository\PropertyRepository;
use App\Quote\Entity\Quote;
use App\Quote\Enum\QuoteDeliveryChannel;
use App\Quote\Repository\QuoteRepository;
use App\Quote\Service\QuoteMailer;
use App\Quote\Service\QuotePdfGenerator;
use App\Shared\Clock\ClockInterface;
use App\Shared\Money\Money;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\Uid\Ulid;

final class QuoteDownloadController extends AbstractController
{
    public function __construct(
        private readonly CheckoutResumeService $resume,
        private readonly PropertyRepository $properties,
        private readonly ProjectRepository $projects,
        private readonly DiagnosticRepository $diagnostics,
        private readonly DiagnosticPackageRepository $packages,
        private readonly DiagnosticPackageItemRepository $packageItems,
        private readonly PriceCalculator $prices,
        private readonly BundlePriceCalculator $bundlePrices,
        private readonly PromoCodeRepository $promoCodes,
        private readonly QuoteRepository $quotes,
        private readonly QuotePdfGenerator $pdfGenerator,
        private readonly QuoteMailer $quoteMailer,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
        private readonly LiveQuoteCalculator $liveQuote = new LiveQuoteCalculator(),
    ) {
    }

    #[Route('/checkout/{token}/quote', name: 'app_checkout_quote_download', methods: ['POST'])]
    public function download(Request $request, string $token): Response
    {
        $session = $this->resume->findByToken($token);
        if (null === $session) {
            return $this->redirectToRoute('app_checkout_start');
        }

        if (!$this->isCsrfTokenValid('quote_download_'.$token, (string) $request->request->get('_token'))) {
            $this->addFlash('error', 'Jeton de sécurité invalide. Merci de réessayer.');

            return $this->redirectToRoute('app_checkout_diagnostics', ['token' => $token]);
        }

        $firstName = trim((string) $request->request->get('first_name', ''));
        $lastName = trim((string) $request->request->get('last_name', ''));
        $email = trim((string) $request->request->get('email', ''));
        $phone = trim((string) $request->request->get('phone', ''));
        $postalAddress = trim((string) $request->request->get('postal_address', ''));
        $consent = (bool) $request->request->get('consent');
        $delivery = 'email' === $request->request->get('delivery')
            ? QuoteDeliveryChannel::EMAIL
            : QuoteDeliveryChannel::PDF;

        if ('' === $firstName || '' === $lastName || '' === $postalAddress || !$consent || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->addFlash('error', 'Veuillez remplir tous les champs obligatoires pour obtenir votre devis.');

            return $this->redirectToRoute('app_checkout_diagnostics', ['token' => $token]);
        }

        $now = $this->clock->now();
        $property = null !== $session->propertyId() ? $this->properties->findById($session->propertyId()) : null;
        $project = null !== $session->projectId() ? $this->projects->findById($session->projectId()) : null;

        $rawDiagIds = $request->request->all('diagnostic_ids');
        $rawPackId = trim((string) $request->request->get('primary_package_id', ''));
        $promoCodeInput = strtoupper(trim((string) $request->request->get('promo_code', '')));

        $primaryPack = ('' !== $rawPackId && Ulid::isValid($rawPackId)) ? $this->packages->find(Ulid::fromString($rawPackId)) : null;

        $items = [];
        $calcItems = [];
        $context = new PricingContext(
            at: $now,
            surface: $property?->surface(),
            postalCode: $property?->address()->postalCode,
        );

        foreach ($rawDiagIds as $rawId) {
            if (!is_string($rawId) || !Ulid::isValid($rawId)) {
                continue;
            }
            $diag = $this->diagnostics->find(Ulid::fromString($rawId));
            if (null === $diag) {
                continue;
            }
            $inPack = !$this->bundlePrices->isExcludedFromBundle($diag);
            if (!$inPack) {
                $price = $this->bundlePrices->specialOptionPriceTtc(
                    $diag->reference(),
                    $property?->type() ?? PropertyType::OTHER,
                    $property?->surface(),
                );
                if (null === $price) {
                    $q = $this->prices->calculate($diag, $context);
                    $price = PriceStatus::PENDING_REVIEW === $q->status ? null : $q->subtotalHt;
                }
            } else {
                $q = $this->prices->calculate($diag, $context);
                $price = PriceStatus::PENDING_REVIEW === $q->status ? null : $q->subtotalHt;
            }

            $calcItems[] = ['price' => $price, 'inPack' => $inPack];
            $items[] = [
                'label' => $inPack ? $diag->name() : $diag->name().' (Hors pack)',
                'amount' => $price?->amount,
                'kind' => $inPack ? 'package' : 'unit',
            ];
        }

        $promo = '' !== $promoCodeInput ? $this->promoCodes->findOneByCode($promoCodeInput) : null;
        $breakdown = $this->liveQuote->calculate($calcItems, $promo, $now, null, $property?->surface());

        if ($breakdown->selectedCount > 0) {
            $items[] = [
                'label' => $breakdown->travelOffered ? 'Frais de déplacement (offerts dès 4 diagnostics)' : 'Frais de déplacement',
                'amount' => $breakdown->travelAmount->amount,
                'kind' => 'travel',
            ];
        }

        $subtotal = $breakdown->subtotal->add($breakdown->travelAmount);
        $discount = $breakdown->packDiscountAmount->add($breakdown->promoDiscount);
        $appliedPromo = bccomp($breakdown->promoDiscount->amount, '0', 2) > 0 && null !== $promo ? $promo->code() : null;
        $total = $breakdown->total;

        $addr = $property?->address();
        $propertyAddress = null !== $addr
            ? sprintf('%s, %s %s', $addr->street, $addr->postalCode, $addr->city)
            : $postalAddress;

        $reference = sprintf('DEV-%s-%04d', $now->format('Ymd'), random_int(1000, 9999));

        $quote = new Quote(
            reference: $reference,
            firstName: $firstName,
            lastName: $lastName,
            email: $email,
            phone: '' !== $phone ? $phone : null,
            postalAddress: $postalAddress,
            consentGiven: $consent,
            projectType: $project?->type()->label() ?? 'Diagnostic',
            propertyType: $property?->type()->label() ?? 'Bien',
            surface: $property?->surface(),
            constructionYear: $property?->constructionYear(),
            propertyAddress: $propertyAddress,
            packageName: $primaryPack?->name(),
            items: $items,
            promoCode: $appliedPromo,
            subtotalTtc: $subtotal->amount,
            discountTtc: $discount->amount,
            totalTtc: $total->amount,
            deliveryChannel: $delivery,
            checkoutSessionId: $session->id(),
            createdAt: $now,
        );

        $this->quotes->save($quote);
        $this->em->flush();

        $pdfBytes = $this->pdfGenerator->generate($quote);

        if (QuoteDeliveryChannel::EMAIL === $delivery) {
            $resumeUrl = $this->generateUrl('app_checkout_diagnostics', ['token' => $token], UrlGeneratorInterface::ABSOLUTE_URL);
            $this->quoteMailer->send($quote, $pdfBytes, $resumeUrl);
            $this->addFlash('success', sprintf('Votre devis %s a été envoyé par e-mail à %s.', $quote->reference(), $quote->email()));

            return $this->redirectToRoute('app_checkout_diagnostics', ['token' => $token]);
        }

        return new Response($pdfBytes, Response::HTTP_OK, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => sprintf('attachment; filename="devis-%s.pdf"', $quote->reference()),
        ]);
    }
}
