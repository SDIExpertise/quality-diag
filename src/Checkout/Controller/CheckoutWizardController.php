<?php

declare(strict_types=1);

namespace App\Checkout\Controller;

use App\Appointment\Entity\Appointment;
use App\Appointment\Repository\AppointmentRepository;
use App\Cart\Repository\CartRepository;
use Doctrine\ORM\EntityManagerInterface;
use App\Checkout\Dto\BookingStepInput;
use App\Checkout\Dto\DiagnosticsStepInput;
use App\Checkout\Dto\ProjectStepInput;
use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutState;
use App\Checkout\Service\CheckoutResumeService;
use App\Checkout\Service\CheckoutSessionFactory;
use App\Checkout\Service\CheckoutWizardService;
use App\Diagnostic\Service\DiagnosticCatalog;
use App\Order\Repository\OrderRepository;
use App\Package\Service\PackageRecommender;
use App\Payment\Service\PaymentIntentService;
use App\Project\Enum\ProjectType;
use App\Project\Repository\ProjectRepository;
use App\Property\Enum\PropertyType;
use App\Property\Repository\PropertyRepository;
use App\Property\Service\ApiAdresseGeocoder;
use App\Shared\Clock\ClockInterface;
use App\Zone\Service\ZoneCommuneService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\Uid\Ulid;

#[Route('/checkout', name: 'app_checkout_')]
final class CheckoutWizardController extends AbstractController
{
    private const string COOKIE_NAME = 'checkout_token';
    private const int COOKIE_TTL_SECONDS = 604800; // 7 jours
    private const int RETURN_MAX_ATTEMPTS = 20;     // ~1 min à 3 s d'intervalle

    public function __construct(
        private readonly CheckoutSessionFactory $factory,
        private readonly CheckoutResumeService $resume,
        private readonly CheckoutWizardService $wizard,
        private readonly CartRepository $carts,
        private readonly PropertyRepository $properties,
        private readonly ProjectRepository $projects,
        private readonly DiagnosticCatalog $catalog,
        private readonly PackageRecommender $recommender,
        private readonly OrderRepository $orders,
        private readonly AppointmentRepository $appointments,
        private readonly PaymentIntentService $paymentIntentService,
        private readonly EntityManagerInterface $em,
        private readonly ClockInterface $clock,
        private readonly ZoneCommuneService $zoneCommuneService,
        #[Autowire(env: 'PAYMENT_DEFAULT_GATEWAY')]
        private readonly string $defaultGateway,
    ) {
    }

    #[Route('/start', name: 'start', methods: ['GET', 'POST'])]
    public function start(Request $request): Response
    {
        $result = $this->factory->start();
        $token = $result['token'];

        $params = ['token' => $token];
        foreach (['project', 'property_type', 'city', 'surface'] as $key) {
            $val = trim((string) $request->query->get($key, ''));
            if ('' !== $val) {
                $params[$key] = $val;
            }
        }

        $pendingPromo = strtoupper(trim((string) $request->query->get('promo', '')));
        if ('' !== $pendingPromo) {
            $request->getSession()->set('pending_promo_code', $pendingPromo);
        }

        $unitDiag = trim((string) $request->query->get('diagnostic', ''));
        if ('' !== $unitDiag) {
            $request->getSession()->set('checkout_unit_diagnostic_'.$token, $unitDiag);
        }

        $response = $this->redirectToRoute('app_checkout_project', $params);
        $response->headers->setCookie($this->cookie($token));

        return $response;
    }

    #[Route('/{token}/project', name: 'project', methods: ['GET', 'POST'])]
    public function project(Request $request, string $token): Response
    {
        $session = $this->resumeOrNull($token);
        if (null === $session) {
            return $this->redirectToRoute('app_checkout_start');
        }

        $errors = [];
        if ($request->isMethod('POST')) {
            try {
                $input = $this->buildProjectInput($request);
                if (!ApiAdresseGeocoder::isAllowedPostalCode($input->postalCode)) {
                    $errors[] = 'Nous intervenons uniquement en Île-de-France (75, 77, 78, 91, 92, 93, 94, 95).';
                } else {
                    $zone = $this->zoneCommuneService->resolveForPostalCode($input->postalCode);
                    if ($zone !== null && !$zone->allowOnlineBooking) {
                        $errors[] = 'Cette commune ne permet pas la réservation en ligne. Appelez-nous au 01 60 43 48 29.';
                    } elseif ($zone === null) {
                        // Commune hors de la zone de couverture connue — on accepte (garde-fou dept. suffit)
                        $this->wizard->submitProjectStep($session, $input);

                        return $this->redirectToRoute('app_checkout_diagnostics', ['token' => $token]);
                    } else {
                        $this->wizard->submitProjectStep($session, $input);

                        return $this->redirectToRoute('app_checkout_diagnostics', ['token' => $token]);
                    }
                }
            } catch (\InvalidArgumentException|\DomainException|\ValueError $e) {
                $errors[] = 'Veuillez sélectionner un type de projet et un type de bien.';
            }
        }

        $property = $session->propertyId() !== null
            ? $this->properties->findById($session->propertyId())
            : null;

        return $this->render('checkout/step_project.html.twig', [
            'token' => $token,
            'session' => $session,
            'property' => $property,
            'project_types' => array_values(array_filter(ProjectType::cases(), fn($t) => $t !== ProjectType::OTHER)),
            'property_types' => PropertyType::cases(),
            'errors' => $errors,
            'form' => $this->collectProjectFormValues($request, $property, $session),
            'current_step' => 1,
        ]);
    }

    #[Route('/{token}/diagnostics', name: 'diagnostics', methods: ['GET', 'POST'])]
    public function diagnostics(Request $request, string $token): Response
    {
        $session = $this->resumeOrNull($token);
        if (null === $session) {
            return $this->redirectToRoute('app_checkout_start');
        }

        if (null === $session->projectId() || null === $session->propertyId()) {
            return $this->redirectToRoute('app_checkout_project', ['token' => $token]);
        }

        $errors = [];
        if ($request->isMethod('POST')) {
            try {
                $diagnosticIds = $this->collectUlids($request->request->all('diagnostic_ids'));
                $packageIds = $this->collectUlids($request->request->all('package_ids'));
                $promoCode = $this->nullable($request->request->get('promo_code'));
                $rawPrimaryPack = $this->nullable($request->request->get('primary_package_id'));
                $primaryPackId = (null !== $rawPrimaryPack && Ulid::isValid($rawPrimaryPack)) ? Ulid::fromString($rawPrimaryPack) : null;
                $input = new DiagnosticsStepInput($diagnosticIds, $packageIds, $promoCode, $primaryPackId);
                $this->wizard->submitDiagnosticsStep($session, $input);

                return $this->redirectToRoute('app_checkout_customer', ['token' => $token]);
            } catch (\InvalidArgumentException|\DomainException $e) {
                $errors[] = $e->getMessage();
            }
        }

        $cart = $this->carts->findByCheckoutSession($session->id());
        $property = $this->properties->findById($session->propertyId());

        $selectedDiagIds = $request->isMethod('POST')
            ? array_map('strval', $this->collectUlids($request->request->all('diagnostic_ids')))
            : $this->cartDiagnosticIds($cart);

        if ([] === $selectedDiagIds && !$request->isMethod('POST')) {
            $unitRef = (string) $request->getSession()->get('checkout_unit_diagnostic_'.$token, '');
            if ('' !== $unitRef) {
                $unitDiag = $this->catalog->findByReference($unitRef);
                if (null !== $unitDiag) {
                    $selectedDiagIds = [(string) $unitDiag->id()];
                }
            }
        }

        $pendingPromo = (string) $request->getSession()->get('pending_promo_code', '');
        if ('' !== $pendingPromo) {
            $request->getSession()->remove('pending_promo_code');
        }

        return $this->render('checkout/step_diagnostics.html.twig', [
            'token' => $token,
            'session' => $session,
            'cart' => $cart,
            'property' => $property,
            'project_type' => $this->projectTypeOfSession($session),
            'selected_diagnostic_ids' => $selectedDiagIds,
            'selected_package_ids' => $request->isMethod('POST')
                ? array_map('strval', $this->collectUlids($request->request->all('package_ids')))
                : $this->cartPackageIds($cart),
            'pending_promo_code' => $pendingPromo,
            'errors' => $errors,
            'current_step' => 2,
        ]);
    }

    /** @return list<string> */
    private function cartDiagnosticIds(?\App\Cart\Entity\Cart $cart): array
    {
        $ids = [];
        foreach ($cart?->items() ?? [] as $item) {
            if (\App\Cart\Enum\CartItemSource::UNIT === $item->sourceType()) {
                $ids[] = (string) $item->diagnosticId();
            }
        }

        return $ids;
    }

    /** @return list<string> */
    private function cartPackageIds(?\App\Cart\Entity\Cart $cart): array
    {
        $ids = [];
        foreach ($cart?->items() ?? [] as $item) {
            if (null !== $item->packageId()) {
                $ids[(string) $item->packageId()] = (string) $item->packageId();
            }
        }

        return array_values($ids);
    }

    #[Route('/{token}/customer', name: 'customer', methods: ['GET', 'POST'])]
    public function customer(Request $request, string $token): Response
    {
        $session = $this->resumeOrNull($token);
        if (null === $session) {
            return $this->redirectToRoute('app_checkout_start');
        }

        if ($session->state() === CheckoutState::STARTED) {
            return $this->redirectToRoute('app_checkout_project', ['token' => $token]);
        }

        $errors = [];
        $sessionKey = 'checkout_customer_'.$token;
        $cart = $this->carts->findByCheckoutSession($session->id());
        $requiresAdeme = false;
        foreach ($cart?->items() ?? [] as $item) {
            $lbl = strtoupper($item->label());
            if (str_contains($lbl, 'DPE') || str_contains($lbl, 'PERFORMANCE ÉNERGÉTIQUE') || str_contains($lbl, 'AUDIT')) {
                $requiresAdeme = true;
                break;
            }
        }

        if ($request->isMethod('POST')) {
            $rawAdeme = $request->request->get('ademe_consent');
            $data = [
                'first_name' => trim((string) $request->request->get('first_name', '')),
                'last_name' => trim((string) $request->request->get('last_name', '')),
                'email' => trim((string) $request->request->get('email', '')),
                'phone' => trim((string) $request->request->get('phone', '')),
                'additional_information' => $this->nullable($request->request->get('additional_information')),
                'payment_mode' => trim((string) $request->request->get('payment_mode', 'deferred')),
                'consent' => (bool) $request->request->get('consent'),
                'ademe_consent' => ('1' === $rawAdeme) ? '1' : (('0' === $rawAdeme) ? '0' : null),
            ];

            if ('' === $data['first_name'] || '' === $data['last_name']) {
                $errors[] = 'Veuillez renseigner votre prénom et votre nom.';
            }
            if ('' === $data['email'] || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
                $errors[] = 'Veuillez renseigner une adresse e-mail valide.';
            }
            if ('' === $data['phone']) {
                $errors[] = 'Veuillez renseigner un numéro de téléphone.';
            }
            if (!$data['consent']) {
                $errors[] = 'Veuillez accepter la politique de traitement des données.';
            }

            if ([] === $errors) {
                $request->getSession()->set($sessionKey, $data);

                return $this->redirectToRoute('app_checkout_booking', ['token' => $token]);
            }

            $form = $data;
        } else {
            $saved = $request->getSession()->get($sessionKey);
            $form = is_array($saved) ? $saved : $this->collectBookingFormValues($request, $session);
        }

        return $this->render('checkout/step_customer.html.twig', [
            'token' => $token,
            'session' => $session,
            'cart' => $cart,
            'errors' => $errors,
            'form' => $form,
            'requires_ademe' => $requiresAdeme,
            'current_step' => 3,
        ]);
    }

    #[Route('/{token}/booking', name: 'booking', methods: ['GET', 'POST'])]
    public function booking(Request $request, string $token): Response
    {
        $session = $this->resumeOrNull($token);
        if (null === $session) {
            return $this->redirectToRoute('app_checkout_start');
        }

        if ($session->state() === CheckoutState::STARTED) {
            return $this->redirectToRoute('app_checkout_project', ['token' => $token]);
        }

        $sessionKey = 'checkout_customer_'.$token;
        $savedCustomer = $request->getSession()->get($sessionKey);
        if (!is_array($savedCustomer) && !$request->request->has('email')) {
            return $this->redirectToRoute('app_checkout_customer', ['token' => $token]);
        }

        $cart = $this->carts->findByCheckoutSession($session->id());
        $hasAssainissement = false;
        foreach ($cart?->items() ?? [] as $item) {
            if (str_contains(strtoupper($item->label()), 'ASSAINISSEMENT')) {
                $hasAssainissement = true;
                break;
            }
        }

        $errors = [];
        if ($request->isMethod('POST')) {
            try {
                $customerData = is_array($savedCustomer) ? $savedCustomer : $request->request->all();
                $requestedSlots = $this->parseRequestedSlots((string) $request->request->get('requested_slots', ''));
                $assainSlot = $this->parseSingleSlot((string) $request->request->get('assainissement_slot', ''));
                $slotId = $this->resolveOrCreateHeldSlotId($request, $session);

                $input = new BookingStepInput(
                    firstName: trim((string) ($customerData['first_name'] ?? '')),
                    lastName: trim((string) ($customerData['last_name'] ?? '')),
                    email: trim((string) ($customerData['email'] ?? '')),
                    phone: trim((string) ($customerData['phone'] ?? '')),
                    selectedSlotId: $slotId,
                    paidOnline: 'online' === ($customerData['payment_mode'] ?? ''),
                    additionalInformation: $this->nullable($customerData['additional_information'] ?? null),
                    consentGiven: (bool) ($customerData['consent'] ?? false),
                    cgvAccepted: (bool) ($customerData['cgv_accepted'] ?? false),
                    expressReport: (bool) $request->request->get('express_report'),
                    ademeConsent: isset($customerData['ademe_consent']) ? ('1' === (string) $customerData['ademe_consent']) : null,
                    requestedSlots: $requestedSlots,
                    assainissementSlot: $assainSlot,
                );

                $this->wizard->submitBookingStep($session, $input);
                $request->getSession()->remove($sessionKey);

                if ($input->paidOnline) {
                    return $this->redirectToRoute('app_checkout_payment', ['token' => $token]);
                }

                return $this->redirectToRoute('app_checkout_confirmation', ['token' => $token]);
            } catch (\InvalidArgumentException|\DomainException $e) {
                $errors[] = $e->getMessage();
            }
        }

        return $this->render('checkout/step_booking.html.twig', [
            'token' => $token,
            'session' => $session,
            'cart' => $cart,
            'errors' => $errors,
            'customer_form' => is_array($savedCustomer) ? $savedCustomer : [],
            'has_assainissement' => $hasAssainissement,
            'current_step' => 4,
        ]);
    }

    /** @return list<array{date: string, start: string, end: string}> */
    private function parseRequestedSlots(string $json): array
    {
        if ('' === trim($json)) {
            return [];
        }
        $decoded = json_decode($json, true);
        if (!is_array($decoded)) {
            return [];
        }
        $slots = [];
        foreach (array_slice($decoded, 0, 2) as $entry) {
            $parsed = $this->normalizeSlotEntry($entry);
            if (null !== $parsed) {
                $slots[] = $parsed;
            }
        }

        return $slots;
    }

    /** @return array{date: string, start: string, end: string}|null */
    private function parseSingleSlot(string $json): ?array
    {
        if ('' === trim($json)) {
            return null;
        }
        $decoded = json_decode($json, true);

        return $this->normalizeSlotEntry($decoded);
    }

    /** @return array{date: string, start: string, end: string}|null */
    private function normalizeSlotEntry(mixed $entry): ?array
    {
        if (!is_array($entry)) {
            return null;
        }
        $date = trim((string) ($entry['date'] ?? ''));
        $start = trim((string) ($entry['start'] ?? ''));
        $end = trim((string) ($entry['end'] ?? ''));
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !preg_match('/^\d{2}:\d{2}$/', $start) || !preg_match('/^\d{2}:\d{2}$/', $end)) {
            return null;
        }

        return ['date' => $date, 'start' => $start, 'end' => $end];
    }

    #[Route('/{token}/confirmation', name: 'confirmation', methods: ['GET'])]
    public function confirmation(string $token): Response
    {
        $session = $this->resume->findByToken($token);
        if (null === $session) {
            return $this->redirectToRoute('app_checkout_start');
        }

        $order = $session->projectId() !== null
            ? $this->orders->findByProjectId($session->projectId())
            : null;

        $appointment = ($order !== null && $order->appointmentId() !== null)
            ? $this->appointments->findById($order->appointmentId())
            : null;

        $property = $session->propertyId() !== null
            ? $this->properties->findById($session->propertyId())
            : null;

        $enhancedUserData = $this->buildEnhancedConversionUserData($order, $session);

        return $this->render('checkout/confirmation.html.twig', [
            'token' => $token,
            'session' => $session,
            'order' => $order,
            'appointment' => $appointment,
            'property' => $property,
            'enhanced_conversion_user_data' => $enhancedUserData,
        ]);
    }

    /**
     * Retourne uniquement les empreintes SHA-256 (Google Ads Enhanced Conversions via sGTM).
     * Aucune PII en clair n'est exposée au DOM ni au dataLayer GA4.
     *
     * @return array{sha256_email_address?: string, sha256_phone_number?: string}
     */
    private function buildEnhancedConversionUserData(?\App\Order\Entity\Order $order, CheckoutSession $session): array
    {
        $customer = $order?->customer() ?? $session->customer();
        if (null === $customer) {
            return [];
        }

        $out = [];
        $email = strtolower(trim($customer->email()));
        if ('' !== $email) {
            $out['sha256_email_address'] = hash('sha256', $email);
        }

        $rawPhone = (string) ($customer->phone() ?? '');
        $digits = preg_replace('/\D+/', '', $rawPhone) ?? '';
        if ('' !== $digits) {
            if (10 === strlen($digits) && str_starts_with($digits, '0')) {
                $e164 = '+33'.substr($digits, 1);
            } elseif (str_starts_with($digits, '33') && strlen($digits) >= 11) {
                $e164 = '+'.$digits;
            } else {
                $e164 = '+'.$digits;
            }
            $out['sha256_phone_number'] = hash('sha256', $e164);
        }

        return $out;
    }

    #[Route('/{token}/payment', name: 'payment', methods: ['GET', 'POST'])]
    public function payment(Request $request, string $token): Response
    {
        $session = $this->resumeOrNull($token);
        if (null === $session) {
            return $this->redirectToRoute('app_checkout_start');
        }

        if ($session->state() === CheckoutState::COMPLETED) {
            return $this->redirectToRoute('app_checkout_confirmation', ['token' => $token]);
        }

        if ($session->state() !== CheckoutState::PENDING_PAYMENT) {
            return $this->redirectToRoute('app_checkout_booking', ['token' => $token]);
        }

        $order = $session->projectId() !== null
            ? $this->orders->findByProjectId($session->projectId())
            : null;

        if (null === $order) {
            return $this->redirectToRoute('app_checkout_booking', ['token' => $token]);
        }

        $error = null;
        if ($request->isMethod('POST')) {
            try {
                $returnUrl = $this->generateUrl(
                    'app_checkout_payment_return',
                    ['token' => $token],
                    UrlGeneratorInterface::ABSOLUTE_URL,
                );
                $cancelUrl = $this->generateUrl(
                    'app_checkout_payment_cancel',
                    ['token' => $token],
                    UrlGeneratorInterface::ABSOLUTE_URL,
                );

                $outcome = $this->paymentIntentService->createIntent(
                    $order,
                    $this->defaultGateway,
                    $returnUrl,
                    $cancelUrl,
                );

                return $this->redirect($outcome->descriptor->redirectUrl);
            } catch (\DomainException $e) {
                $error = $e->getMessage();
            }
        }

        return $this->render('checkout/step_payment.html.twig', [
            'token' => $token,
            'session' => $session,
            'order' => $order,
            'error' => $error,
            'current_step' => 3,
        ]);
    }

    #[Route('/{token}/payment/return', name: 'payment_return', methods: ['GET'])]
    public function paymentReturn(Request $request, string $token): Response
    {
        $session = $this->resumeOrNull($token);
        if (null === $session) {
            return $this->redirectToRoute('app_checkout_start');
        }

        $order = null !== $session->projectId()
            ? $this->orders->findByProjectId($session->projectId())
            : null;

        if (null === $order) {
            return $this->redirectToRoute('app_checkout_booking', ['token' => $token]);
        }

        // L'état réel vient du webhook : l'URL de retour ne prouve rien.
        $paymentStatus = $order->paymentStatus();
        if (CheckoutState::COMPLETED === $session->state()
            || \App\Order\Enum\OrderPaymentStatus::PAID === $paymentStatus
            || \App\Order\Enum\OrderPaymentStatus::AUTHORIZED === $paymentStatus) {
            return $this->redirectToRoute('app_checkout_confirmation', ['token' => $token]);
        }

        if (\App\Order\Enum\OrderPaymentStatus::FAILED === $paymentStatus
            || \App\Order\Enum\OrderPaymentStatus::CANCELLED === $paymentStatus) {
            $this->addFlash('warning', 'Le paiement a échoué. Vous pouvez réessayer.');

            return $this->redirectToRoute('app_checkout_payment', ['token' => $token]);
        }

        $attempt = max(0, $request->query->getInt('n'));

        return $this->render('checkout/payment_return.html.twig', [
            'token' => $token,
            'session' => $session,
            'order' => $order,
            'attempt' => $attempt,
            'timed_out' => $attempt >= self::RETURN_MAX_ATTEMPTS,
            'current_step' => 3,
        ]);
    }

    #[Route('/{token}/payment/cancel', name: 'payment_cancel', methods: ['GET'])]
    public function paymentCancel(string $token): Response
    {
        $session = $this->resumeOrNull($token);
        if (null === $session) {
            return $this->redirectToRoute('app_checkout_start');
        }

        return $this->render('checkout/payment_cancel.html.twig', [
            'token' => $token,
            'session' => $session,
            'current_step' => 3,
        ]);
    }

    private function resumeOrNull(string $token): ?CheckoutSession
    {
        return $this->resume->resume($token);
    }

    private function buildProjectInput(Request $request): ProjectStepInput
    {
        $data = $request->request;

        return new ProjectStepInput(
            projectType: ProjectType::from((string) $data->get('project_type')),
            propertyType: PropertyType::from((string) $data->get('property_type')),
            street: trim((string) $data->get('street')),
            postalCode: trim((string) $data->get('postal_code')),
            city: trim((string) $data->get('city')),
            country: trim((string) ($data->get('country') ?? 'France')),
            complement: $this->nullable($data->get('complement')),
            surface: $this->nullableInt($data->get('surface')),
            constructionYear: $this->nullableInt($data->get('construction_year')),
            floor: $this->nullableInt($data->get('floor')),
            roomCount: $this->nullableInt($data->get('room_count')),
            levelCount: $this->nullableInt($data->get('level_count')),
            characteristics: [
                'hasCellar' => (bool) $data->get('has_cellar'),
                'hasGarage' => (bool) $data->get('has_garage'),
                'hasDependencies' => (bool) $data->get('has_dependencies'),
                'occupation' => $this->nullable($data->get('occupation')),
            ],
            additionalInformation: $this->nullable($data->get('additional_information')),
        );
    }

    private function buildBookingInput(Request $request): BookingStepInput
    {
        $data = $request->request;
        $rawSlotId = $this->nullable($data->get('selected_slot_id'));

        return new BookingStepInput(
            firstName: trim((string) $data->get('first_name')),
            lastName: trim((string) $data->get('last_name')),
            email: trim((string) $data->get('email')),
            phone: trim((string) $data->get('phone')),
            selectedSlotId: $rawSlotId,
            paidOnline: 'online' === $data->get('payment_mode'),
            additionalInformation: $this->nullable($data->get('additional_information')),
            consentGiven: (bool) $data->get('consent'),
            cgvAccepted: (bool) $data->get('cgv_accepted'),
        );
    }

    /**
     * @param array<int, string|null> $raw
     * @return list<Ulid>
     */
    private function collectUlids(array $raw): array
    {
        $ulids = [];
        foreach ($raw as $value) {
            if (!is_string($value) || '' === $value || !Ulid::isValid($value)) {
                continue;
            }
            $ulids[] = Ulid::fromString($value);
        }

        return $ulids;
    }

    private function cookie(string $value): Cookie
    {
        return Cookie::create(
            name: self::COOKIE_NAME,
            value: $value,
            expire: time() + self::COOKIE_TTL_SECONDS,
            path: '/checkout',
            secure: null,
            httpOnly: true,
            sameSite: Cookie::SAMESITE_LAX,
        );
    }

    private function nullable(mixed $value): ?string
    {
        if (null === $value) {
            return null;
        }
        $trimmed = trim((string) $value);

        return '' === $trimmed ? null : $trimmed;
    }

    private function nullableInt(mixed $value): ?int
    {
        if (null === $value || '' === $value) {
            return null;
        }
        if (!is_numeric($value)) {
            return null;
        }

        return (int) $value;
    }

    private function projectTypeOfSession(CheckoutSession $session): ProjectType
    {
        if (null === $session->projectId()) {
            return ProjectType::OTHER;
        }

        return $this->projects->findById($session->projectId())?->type() ?? ProjectType::OTHER;
    }

    /**
     * @return array<string, mixed>
     */
    private function resolveOrCreateHeldSlotId(Request $request, CheckoutSession $session): ?string
    {
        $rawSlotId = $this->nullable($request->request->get('selected_slot_id'));
        if (null !== $rawSlotId) {
            return $rawSlotId;
        }

        $openSlot = $this->nullable($request->request->get('open_slot'));
        if (null === $openSlot) {
            return null;
        }

        $parts = explode('|', $openSlot);
        if (3 !== count($parts)) {
            throw new \InvalidArgumentException('Créneau sélectionné invalide.');
        }

        $startAt = \DateTimeImmutable::createFromFormat('Y-m-d H:i', $parts[0].' '.$parts[1]);
        $endAt = \DateTimeImmutable::createFromFormat('Y-m-d H:i', $parts[0].' '.$parts[2]);
        if (false === $startAt || false === $endAt || $endAt <= $startAt) {
            throw new \InvalidArgumentException('Créneau sélectionné invalide.');
        }

        $location = null;
        if (null !== $session->propertyId()) {
            $property = $this->properties->findById($session->propertyId());
            if (null !== $property) {
                $addr = $property->address();
                $location = sprintf('%s, %s %s', $addr->street, $addr->postalCode, $addr->city);
            }
        }

        $appointment = new Appointment($startAt, $endAt, null, $location);
        $appointment->hold($this->clock->now()->modify('+15 minutes'));
        $this->appointments->save($appointment);
        $this->em->flush();

        return (string) $appointment->id();
    }

    private function collectProjectFormValues(Request $request, ?object $property, CheckoutSession $session): array
    {
        if ($request->isMethod('POST')) {
            return $request->request->all();
        }
        if (null === $property) {
            $projectMap = ['vente' => 'sale', 'location' => 'rental', 'renovation' => 'renovation'];
            $propMap = ['appartement' => 'apartment', 'maison' => 'house', 'immeuble' => 'building', 'commerce' => 'commercial', 'tertiaire' => 'commercial', 'autre' => 'other'];
            $qProject = strtolower(trim((string) $request->query->get('project', '')));
            $qProp = strtolower(trim((string) $request->query->get('property_type', '')));
            $qCity = trim((string) $request->query->get('city', ''));
            $qSurface = $this->nullableInt($request->query->get('surface'));

            return array_filter([
                'project_type' => $projectMap[$qProject] ?? ($qProject ?: null),
                'property_type' => $propMap[$qProp] ?? ($qProp ?: null),
                'city' => '' !== $qCity ? $qCity : null,
                'surface' => (null !== $qSurface && $qSurface > 0) ? $qSurface : null,
            ], static fn ($v) => null !== $v);
        }
        /** @var \App\Property\Entity\Property $property */
        $address = $property->address();

        return [
            'project_type' => $this->projectTypeOfSession($session)->value,
            'property_type' => $property->type()->value,
            'street' => $address->street,
            'postal_code' => $address->postalCode,
            'city' => $address->city,
            'country' => $address->country,
            'complement' => $address->complement,
            'surface' => $property->surface(),
            'construction_year' => $property->constructionYear(),
            'floor' => $property->floor(),
            'room_count' => $property->roomCount(),
            'level_count' => $property->levelCount(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function collectBookingFormValues(Request $request, CheckoutSession $session): array
    {
        if ($request->isMethod('POST')) {
            return $request->request->all();
        }

        $customer = $session->customer();
        if (null === $customer) {
            return [];
        }

        return [
            'first_name' => $customer->firstName(),
            'last_name' => $customer->lastName(),
            'email' => $customer->email(),
            'phone' => $customer->phone(),
        ];
    }
}
