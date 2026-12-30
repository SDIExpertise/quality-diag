<?php

declare(strict_types=1);

namespace App\Checkout\Service;

use App\Appointment\Enum\AppointmentStatus;
use App\Appointment\Repository\AppointmentRepository;
use App\Cart\Repository\CartRepository;
use App\Cart\Service\CartManager;
use App\Checkout\Dto\BookingStepInput;
use App\Checkout\Dto\DiagnosticsStepInput;
use App\Checkout\Dto\ProjectStepInput;
use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutStep;
use App\Checkout\Enum\CheckoutTransition;
use App\Customer\Entity\Customer;
use App\Customer\Repository\CustomerRepository;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Order\Ademe\AdemeConsentService;
use App\Order\Cgv\CgvVersion;
use App\Order\Entity\Order;
use App\Order\Notification\OrderNotifier;
use App\Order\Service\OrderFactory;
use App\Package\Repository\DiagnosticPackageItemRepository;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Pricing\Calculator\BundlePriceCalculator;
use App\Pricing\Calculator\DiscountCalculator;
use App\Pricing\Calculator\LiveQuoteCalculator;
use App\Pricing\Calculator\PricingContext;
use App\Pricing\Repository\PromoCodeRepository;
use App\Project\Entity\Project;
use App\Project\Repository\ProjectRepository;
use App\Property\Entity\Property;
use App\Property\Repository\PropertyRepository;
use App\Property\Service\PropertyNormalizer;
use App\Shared\Clock\ClockInterface;
use App\Shared\Money\Money;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\Uid\Ulid;

/**
 * Checkout wizard orchestrator (PRD §3.1, §4-9 ; architecture.md 11.1).
 *
 * Expose une méthode par étape qui applique :
 *  - normalisation d'entrée
 *  - mutation du domaine (Project, Property, Cart, AppointmentRequest...)
 *  - transition de la state machine checkout
 *  - persistance
 *
 * Les Controllers / LiveComponents sont de simples adaptateurs HTTP autour de ce service.
 */
final class CheckoutWizardService
{
    public function __construct(
        private readonly ProjectRepository $projects,
        private readonly PropertyRepository $properties,
        private readonly PropertyNormalizer $propertyNormalizer,
        private readonly CartRepository $carts,
        private readonly CartManager $cartManager,
        private readonly DiagnosticRepository $diagnostics,
        private readonly DiagnosticPackageRepository $packages,
        private readonly AppointmentRepository $appointmentRepository,
        private readonly OrderFactory $orderFactory,
        private readonly CheckoutStateMachine $stateMachine,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
        private readonly ?OrderNotifier $notifier = null,
        private readonly ?PromoCodeRepository $promoCodes = null,
        private readonly ?DiscountCalculator $discounts = null,
        private readonly BundlePriceCalculator $bundlePrices = new BundlePriceCalculator(),
        private readonly ?DiagnosticPackageItemRepository $packageItems = null,
        private readonly ?AdemeConsentService $ademeConsent = null,
        private readonly LiveQuoteCalculator $liveQuote = new LiveQuoteCalculator(),
        private readonly ?CustomerRepository $customers = null,
        private readonly ?RequestStack $requestStack = null,
    ) {
    }

    /**
     * Étape 1 — qualifie le projet et le bien, crée (ou met à jour) Project + Property.
     */
    public function submitProjectStep(CheckoutSession $session, ProjectStepInput $input): void
    {
        $this->assertNotTerminal($session);

        $now = $this->clock->now();

        $address = $this->propertyNormalizer->normalizeAddress(
            street: $input->street,
            postalCode: $input->postalCode,
            city: $input->city,
            country: $input->country,
            complement: $input->complement,
        );

        $surface = $this->propertyNormalizer->normalizeSurface($input->surface);
        $year = $this->propertyNormalizer->normalizeConstructionYear($input->constructionYear);
        $floor = $this->propertyNormalizer->normalizeFloor($input->floor);
        $rooms = $this->propertyNormalizer->normalizeRoomCount($input->roomCount);
        $levels = $this->propertyNormalizer->normalizeLevelCount($input->levelCount);
        $chars = $this->propertyNormalizer->normalizeCharacteristics($input->characteristics);

        // Property
        $property = $session->propertyId() !== null
            ? $this->properties->findById($session->propertyId())
            : null;

        if (null === $property) {
            $property = new Property(
                customer: $session->customer(),
                address: $address,
                type: $input->propertyType,
                surface: $surface,
                constructionYear: $year,
                floor: $floor,
                roomCount: $rooms,
                levelCount: $levels,
                characteristics: $chars,
            );
            $this->properties->save($property);
        } else {
            $property->updateAddress($address);
            $property->updateType($input->propertyType);
            $property->updateDetails($surface, $year, $floor, $rooms, $levels, $chars);
        }

        $session->setPropertyId($property->id(), $now);

        // Project
        $project = $session->projectId() !== null
            ? $this->projects->findById($session->projectId())
            : null;

        if (null === $project) {
            $project = new Project(
                type: $input->projectType,
                propertyId: $property->id(),
                additionalInformation: $input->additionalInformation,
            );
            $this->projects->save($project);
        } else {
            $project->updateType($input->projectType);
            $project->attachProperty($property->id());
            $project->updateAdditionalInformation($input->additionalInformation);
        }

        $session->setProjectId($project->id(), $now);

        // State transitions : started → project_completed → property_completed.
        // Qualification est reportée (module 7 RuleEvaluator) : on applique la
        // transition "complete_qualification" immédiatement avec un no-op pour
        // débloquer l'étape 2. Quand le moteur arrivera, la transition sera
        // conditionnée aux résultats de qualification.
        if ($this->stateMachine->can($session, CheckoutTransition::COMPLETE_PROJECT)) {
            $this->stateMachine->apply($session, CheckoutTransition::COMPLETE_PROJECT);
        }
        if ($this->stateMachine->can($session, CheckoutTransition::COMPLETE_PROPERTY)) {
            $this->stateMachine->apply($session, CheckoutTransition::COMPLETE_PROPERTY);
        }
        if ($this->stateMachine->can($session, CheckoutTransition::COMPLETE_QUALIFICATION)) {
            $this->stateMachine->apply($session, CheckoutTransition::COMPLETE_QUALIFICATION);
        }

        $session->advanceStep(CheckoutStep::DIAGNOSTICS, $now);

        $this->em->flush();
    }

    /**
     * Étape 2 — construit le panier depuis les diagnostics + packs sélectionnés.
     */
    public function submitDiagnosticsStep(CheckoutSession $session, DiagnosticsStepInput $input): void
    {
        $this->assertNotTerminal($session);
        $this->requireProjectAndProperty($session);

        $now = $this->clock->now();
        $cart = $this->carts->findByCheckoutSession($session->id());
        if (null === $cart) {
            throw new \DomainException('Checkout session has no attached cart.');
        }

        $property = $this->properties->findById($session->propertyId());
        $context = new PricingContext(
            at: $now,
            surface: $property?->surface(),
            postalCode: $property?->address()->postalCode,
        );

        // Reset du panier : on retire tous les items pour repartir de la sélection.
        foreach ($cart->items()->toArray() as $existing) {
            $cart->removeItem($existing);
        }

        foreach ($input->packageIds as $packageId) {
            $package = $this->packages->find($packageId);
            if (null === $package) {
                continue;
            }
            $this->cartManager->addPackage($cart, $package, $context);
        }

        foreach ($input->diagnosticIds as $diagnosticId) {
            $diagnostic = $this->diagnostics->find($diagnosticId);
            if (null === $diagnostic) {
                continue;
            }
            $this->cartManager->addDiagnostic($cart, $diagnostic, $context);
        }

        // Tarification dynamique alignée SDI prod (somme unitaires + remise pack 10/15/20 % hors Assainissement + déplacement 60 € offerts dès 4 diags + promo)
        $promo = null;
        if (null !== $input->promoCode && '' !== trim($input->promoCode) && null !== $this->promoCodes) {
            $promo = $this->promoCodes->findOneByCode(strtoupper(trim($input->promoCode)));
        }

        if ([] === $input->packageIds && [] !== $input->diagnosticIds) {
            $currency = $cart->currency();
            $selectedItems = [];

            foreach ($cart->items() as $item) {
                $diag = $this->diagnostics->find($item->diagnosticId());
                if (null === $diag) {
                    continue;
                }
                $inPack = !$this->bundlePrices->isExcludedFromBundle($diag);
                if (!$inPack) {
                    $price = null !== $property
                        ? $this->bundlePrices->specialOptionPriceTtc($diag->reference(), $property->type(), $property->surface(), false, $currency)
                        : null;
                    $price ??= $item->unitPrice();
                } else {
                    $price = $item->unitPrice();
                }

                $selectedItems[] = ['price' => $price, 'inPack' => $inPack];
            }

            if ([] !== $selectedItems) {
                $breakdown = $this->liveQuote->calculate($selectedItems, $promo, $now, $currency, $property?->surface(), $property?->type());
                $gross = $breakdown->subtotal->add($breakdown->travelAmount);
                $totalDiscount = $breakdown->packDiscountAmount->add($breakdown->promoDiscount);
                $cart->updateTotals(
                    $gross,
                    $totalDiscount,
                    $cart->tax(),
                    $breakdown->total,
                    $cart->pricingStatus(),
                    $now,
                );
                if (null !== $promo && bccomp($breakdown->promoDiscount->amount, '0', 2) > 0) {
                    $promo->incrementUsedCount();
                }
            }
        } elseif (null !== $promo && $promo->isUsableAt($now, $cart->subtotal())) {
            $promoDiscount = $promo->computeDiscount($cart->subtotal());
            $cart->updateTotals(
                $cart->subtotal(),
                $promoDiscount,
                $cart->tax(),
                $cart->subtotal()->sub($promoDiscount),
                $cart->pricingStatus(),
                $now,
            );
            $promo->incrementUsedCount();
        }

        if ($this->stateMachine->can($session, CheckoutTransition::CONFIGURE_CART)) {
            $this->stateMachine->apply($session, CheckoutTransition::CONFIGURE_CART);
        }

        $session->advanceStep(CheckoutStep::BOOKING, $now);

        $this->em->flush();
    }

    /**
     * Étape 3 — vérifie le créneau sélectionné + enregistre les coordonnées client,
     * puis crée l'Order via OrderFactory (architecture 15.1).
     *
     * Le créneau est pré-tenu par AvailabilityCalendarComponent (PRD §8.3).
     * On vérifie qu'il est encore valide, puis on applique les transitions.
     *
     * Mode A (paidOnline=true) : la session reste en pending_payment,
     *   Order.status=PENDING_PAYMENT, rendez-vous toujours tenu.
     * Mode B (paidOnline=false) : COMPLETE est appliqué, session passe en completed,
     *   Order.status=CONFIRMED, le hold est transformé en confirmation.
     */
    public function submitBookingStep(CheckoutSession $session, BookingStepInput $input): ?Order
    {
        $this->assertNotTerminal($session);
        $this->requireProjectAndProperty($session);

        $now = $this->clock->now();

        if (null !== $input->selectedSlotId) {
            try {
                $slotUlid = Ulid::fromString($input->selectedSlotId);
            } catch (\InvalidArgumentException) {
                throw new \DomainException('Identifiant de créneau invalide.');
            }
            $appointment = $this->appointmentRepository->findById($slotUlid);

            if (
                null === $appointment
                || $appointment->status() !== AppointmentStatus::HELD
                || $appointment->isHoldExpired($now)
            ) {
                throw new \DomainException('Le créneau sélectionné n\'est plus disponible. Veuillez en choisir un autre.');
            }

            $session->setHeldAppointmentId($slotUlid, $now);
        }

        if ($this->stateMachine->can($session, CheckoutTransition::SELECT_APPOINTMENT)) {
            $this->stateMachine->apply($session, CheckoutTransition::SELECT_APPOINTMENT);
        }
        if ($this->stateMachine->can($session, CheckoutTransition::COMPLETE_CUSTOMER_INFORMATION)) {
            $this->stateMachine->apply($session, CheckoutTransition::COMPLETE_CUSTOMER_INFORMATION);
        }
        if ($input->paidOnline && $this->stateMachine->can($session, CheckoutTransition::REQUEST_PAYMENT)) {
            $this->stateMachine->apply($session, CheckoutTransition::REQUEST_PAYMENT);
        }

        $session->touchUpdated($now);

        $email = strtolower(trim($input->email));
        if ('' !== $email && null !== $this->customers) {
            $customer = $this->customers->findOneByEmail($email);
            if (null === $customer) {
                $customer = new Customer(
                    email: $email,
                    passwordHash: bin2hex(random_bytes(32)),
                    createdAt: $now,
                );
                $this->em->persist($customer);
            }
            $customer->updateProfile(
                firstName: '' !== trim($input->firstName) ? trim($input->firstName) : $customer->firstName(),
                lastName: '' !== trim($input->lastName) ? trim($input->lastName) : $customer->lastName(),
                phone: '' !== trim($input->phone) ? trim($input->phone) : $customer->phone(),
                customerType: $customer->customerType(),
                at: $now,
            );
            $session->attachCustomer($customer, $now);
        }

        $cart = $this->carts->findByCheckoutSession($session->id());
        if (null !== $cart && ($input->expressReport || $input->paidOnline)) {
            $currency = $cart->currency();
            $subtotal = $cart->subtotal();
            $discount = $cart->discount();

            if ($input->expressReport) {
                $subtotal = $subtotal->add(Money::of('50.00', $currency));
            }
            $finalTotal = bccomp($subtotal->amount, $discount->amount, 2) > 0
                ? $subtotal->sub($discount)
                : Money::of('0', $currency);

            $cart->updateTotals($subtotal, $discount, $cart->tax(), $finalTotal, $cart->pricingStatus(), $now);
        }

        $order = $this->orderFactory->createFromCheckoutSession($session, $input->paidOnline);

        if ([] !== $input->requestedSlots) {
            $order->setRequestedSlots($input->requestedSlots);
        }
        if (null !== $input->assainissementSlot) {
            try {
                $assStart = new \DateTimeImmutable($input->assainissementSlot['date'].' '.$input->assainissementSlot['start']);
                $assEnd = new \DateTimeImmutable($input->assainissementSlot['date'].' '.$input->assainissementSlot['end']);
                $order->setAssainissementSlot($assStart, $assEnd);
            } catch (\Throwable) {
                // ignore malformed optional slot
            }
        }
        if (null !== $input->additionalInformation) {
            $order->setCustomerNote($input->additionalInformation);
        }

        if (null !== $input->ademeConsent && null !== $this->ademeConsent) {
            $this->ademeConsent->apply($order, $input->ademeConsent, AdemeConsentService::CHANNEL_CHECKOUT);
        } elseif ($order->requiresAdemeConsent()) {
            $order->ensureAdemeToken();
        }

        if ($input->cgvAccepted) {
            $ip = (string) ($this->requestStack?->getCurrentRequest()?->getClientIp() ?? '');
            $order->recordCgvAcceptance($ip, CgvVersion::CURRENT, $now);
        }

        if (!$input->paidOnline && $this->stateMachine->can($session, CheckoutTransition::COMPLETE)) {
            $this->stateMachine->apply($session, CheckoutTransition::COMPLETE);
            $session->touchUpdated($now);
        }

        $this->em->flush();

        if (!$input->paidOnline) {
            $this->notifier?->orderConfirmed($order);
        }

        return $order;
    }

    private function assertNotTerminal(CheckoutSession $session): void
    {
        if ($session->state()->isTerminal()) {
            throw new \DomainException(sprintf(
                'Checkout session %s is terminal (%s).',
                $session->id()->toRfc4122(),
                $session->state()->value,
            ));
        }
    }

    private function requireProjectAndProperty(CheckoutSession $session): void
    {
        if (null === $session->projectId() || null === $session->propertyId()) {
            throw new \DomainException('Project step must be completed before this step.');
        }
    }
}
