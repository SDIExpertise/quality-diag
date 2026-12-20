<?php

declare(strict_types=1);

namespace App\Tests\Checkout\Service;

use App\Appointment\Entity\Appointment;
use App\Appointment\Enum\AppointmentStatus;
use App\Appointment\Repository\AppointmentRepository;
use App\Cart\Entity\Cart;
use App\Cart\Entity\CartItem;
use App\Cart\Enum\CartItemSource;
use App\Cart\Repository\CartRepository;
use App\Cart\Service\AntiDuplicateResolver;
use App\Cart\Service\CartManager;
use App\Cart\Service\CartRecalculator;
use App\Checkout\Dto\BookingStepInput;
use App\Checkout\Dto\DiagnosticsStepInput;
use App\Checkout\Dto\ProjectStepInput;
use App\Checkout\Entity\CheckoutSession;
use App\Checkout\Enum\CheckoutState;
use App\Checkout\Enum\CheckoutStep;
use App\Checkout\Enum\CheckoutTransition;
use App\Checkout\Service\CheckoutStateMachine;
use App\Checkout\Service\CheckoutWizardService;
use App\Diagnostic\Entity\Diagnostic;
use App\Diagnostic\Enum\DiagnosticCategory;
use App\Diagnostic\Repository\DiagnosticRepository;
use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Repository\OrderRepository;
use App\Order\Service\OrderFactory;
use App\Order\Service\OrderReferenceGenerator;
use App\Package\Repository\DiagnosticPackageItemRepository;
use App\Package\Repository\DiagnosticPackageRepository;
use App\Pricing\Calculator\DiscountCalculator;
use App\Pricing\Calculator\PriceCalculator;
use App\Pricing\Calculator\VatCalculator;
use App\Pricing\Entity\PricingRule;
use App\Pricing\Enum\CalculationType;
use App\Pricing\Repository\PricingRuleRepository;
use App\Package\Service\PackagePriceCalculator;
use App\Project\Entity\Project;
use App\Project\Enum\ProjectType;
use App\Project\Repository\ProjectRepository;
use App\Property\Entity\Property;
use App\Property\Enum\PropertyType;
use App\Property\Repository\PropertyRepository;
use App\Property\Service\PropertyNormalizer;
use App\Shared\Address\Address;
use App\Shared\Clock\FrozenClock;
use App\Shared\Money\Currency;
use App\Shared\Money\Money;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\AllowMockObjectsWithoutExpectations;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;
use Symfony\Component\Workflow\DefinitionBuilder;
use Symfony\Component\Workflow\MarkingStore\MethodMarkingStore;
use Symfony\Component\Workflow\StateMachine;
use Symfony\Component\Workflow\Transition;

#[AllowMockObjectsWithoutExpectations]
final class CheckoutWizardServiceTest extends TestCase
{
    private FrozenClock $clock;

    protected function setUp(): void
    {
        $this->clock = new FrozenClock(new \DateTimeImmutable('2026-06-01 10:00'));
    }

    public function testSubmitProjectStepCreatesProjectAndPropertyAndAdvances(): void
    {
        $session = $this->freshSession();
        $savedProjects = [];
        $savedProperties = [];

        $projects = $this->createMock(ProjectRepository::class);
        $projects->method('save')->willReturnCallback(function (Project $p) use (&$savedProjects): void {
            $savedProjects[] = $p;
        });

        $properties = $this->createMock(PropertyRepository::class);
        $properties->method('save')->willReturnCallback(function (Property $p) use (&$savedProperties): void {
            $savedProperties[] = $p;
        });

        $service = $this->buildService(
            projects: $projects,
            properties: $properties,
        );

        $service->submitProjectStep($session, $this->projectInput());

        self::assertCount(1, $savedProjects);
        self::assertCount(1, $savedProperties);
        self::assertSame(ProjectType::SALE, $savedProjects[0]->type());
        self::assertSame(PropertyType::APARTMENT, $savedProperties[0]->type());
        self::assertNotNull($session->projectId());
        self::assertNotNull($session->propertyId());
        self::assertSame(CheckoutState::QUALIFICATION_COMPLETED, $session->state());
        self::assertSame(CheckoutStep::DIAGNOSTICS, $session->currentStep());
    }

    public function testSubmitProjectStepUpdatesExistingEntities(): void
    {
        $session = $this->freshSession();
        $property = new Property(
            customer: null,
            address: new Address('old', '00000', 'old', 'France'),
            type: PropertyType::HOUSE,
        );
        $project = new Project(ProjectType::RENTAL, $property->id());
        $session->setProjectId($project->id(), $this->clock->now());
        $session->setPropertyId($property->id(), $this->clock->now());

        $projects = $this->createMock(ProjectRepository::class);
        $projects->method('findById')->willReturn($project);
        $projects->expects(self::never())->method('save');

        $properties = $this->createMock(PropertyRepository::class);
        $properties->method('findById')->willReturn($property);
        $properties->expects(self::never())->method('save');

        $service = $this->buildService(projects: $projects, properties: $properties);
        $service->submitProjectStep($session, $this->projectInput());

        self::assertSame(ProjectType::SALE, $project->type());
        self::assertSame(PropertyType::APARTMENT, $property->type());
        self::assertSame('10 rue des Lilas', $property->address()->street);
    }

    public function testSubmitProjectStepRejectsTerminalSession(): void
    {
        $session = $this->freshSession();
        $session->setMarking(CheckoutState::ABANDONED->value);

        $service = $this->buildService();

        $this->expectException(\DomainException::class);
        $service->submitProjectStep($session, $this->projectInput());
    }

    public function testSubmitDiagnosticsStepAddsItemsAndTransitions(): void
    {
        $session = $this->freshSession();
        $property = new Property(null, new Address('10 r', '75000', 'Paris', 'France'), PropertyType::APARTMENT, surface: 60);
        $session->setPropertyId($property->id(), $this->clock->now());
        $session->setProjectId((new Project(ProjectType::SALE, $property->id()))->id(), $this->clock->now());
        // Fast-forward state to qualification_completed.
        $session->setMarking(CheckoutState::QUALIFICATION_COMPLETED->value);

        $cart = new Cart($this->clock->now(), $session, Currency::eur());
        $diagnostic = $this->makeDiagnostic('DPE', 'Diagnostic performance énergétique');

        $carts = $this->createMock(CartRepository::class);
        $carts->method('findByCheckoutSession')->willReturn($cart);

        $diagnostics = $this->createMock(DiagnosticRepository::class);
        $diagnostics->method('find')->willReturn($diagnostic);

        $properties = $this->createMock(PropertyRepository::class);
        $properties->method('findById')->willReturn($property);

        $service = $this->buildService(
            carts: $carts,
            properties: $properties,
            diagnostics: $diagnostics,
        );

        $input = new DiagnosticsStepInput(diagnosticIds: [new Ulid()]);
        $service->submitDiagnosticsStep($session, $input);

        self::assertCount(1, $cart->items());
        self::assertSame(CheckoutState::CART_CONFIGURED, $session->state());
        self::assertSame(CheckoutStep::BOOKING, $session->currentStep());
    }

    public function testSubmitDiagnosticsStepRequiresCart(): void
    {
        $session = $this->freshSession();
        $session->setProjectId((new Ulid()), $this->clock->now());
        $session->setPropertyId((new Ulid()), $this->clock->now());

        $carts = $this->createMock(CartRepository::class);
        $carts->method('findByCheckoutSession')->willReturn(null);

        $service = $this->buildService(carts: $carts);

        $this->expectException(\DomainException::class);
        $service->submitDiagnosticsStep($session, new DiagnosticsStepInput());
    }

    public function testSubmitDiagnosticsStepRequiresProjectStep(): void
    {
        $session = $this->freshSession();

        $service = $this->buildService();

        $this->expectException(\DomainException::class);
        $service->submitDiagnosticsStep($session, new DiagnosticsStepInput());
    }

    public function testSubmitBookingStepWithoutSlotTransitionsToPendingPayment(): void
    {
        $session = $this->freshSession();
        $session->setProjectId(new Ulid(), $this->clock->now());
        $session->setPropertyId(new Ulid(), $this->clock->now());
        $session->setMarking(CheckoutState::CART_CONFIGURED->value);

        $service = $this->buildService();

        $input = new BookingStepInput(
            firstName: 'Alice',
            lastName: 'Martin',
            email: 'alice@example.test',
            phone: '0102030405',
            selectedSlotId: null,
            paidOnline: true,
            consentGiven: true,
        );
        $service->submitBookingStep($session, $input);

        self::assertSame(CheckoutState::PENDING_PAYMENT, $session->state());
        self::assertNull($session->heldAppointmentId());
    }

    public function testSubmitBookingStepCompletesSessionWhenDeferred(): void
    {
        $session = $this->freshSession();
        $session->setProjectId(new Ulid(), $this->clock->now());
        $session->setPropertyId(new Ulid(), $this->clock->now());
        $session->setMarking(CheckoutState::CART_CONFIGURED->value);

        $orderFactory = $this->createMock(OrderFactory::class);
        $orderFactory->expects(self::once())
            ->method('createFromCheckoutSession')
            ->with($session, false)
            ->willReturn($this->createMock(Order::class));

        $service = $this->buildService(orderFactory: $orderFactory);

        $input = new BookingStepInput(
            firstName: 'Alice',
            lastName: 'Martin',
            email: 'alice@example.test',
            phone: '0102030405',
            selectedSlotId: null,
            paidOnline: false,
            consentGiven: true,
        );
        $service->submitBookingStep($session, $input);

        self::assertSame(CheckoutState::COMPLETED, $session->state());
    }

    public function testSubmitBookingStepWithValidHeldSlotStoresAppointmentId(): void
    {
        $session = $this->freshSession();
        $session->setProjectId(new Ulid(), $this->clock->now());
        $session->setPropertyId(new Ulid(), $this->clock->now());
        $session->setMarking(CheckoutState::CART_CONFIGURED->value);

        $slotId = new Ulid();
        $appointment = new Appointment(
            startAt: $this->clock->now()->modify('+1 day'),
            endAt: $this->clock->now()->modify('+1 day +2 hours'),
        );
        // Put it in HELD state
        $appointment->hold($this->clock->now()->modify('+15 minutes'));

        $appointmentRepo = $this->createMock(AppointmentRepository::class);
        $appointmentRepo->method('findById')->willReturn($appointment);

        $service = $this->buildService(appointmentRepository: $appointmentRepo);

        $input = new BookingStepInput(
            firstName: 'Alice',
            lastName: 'Martin',
            email: 'alice@example.test',
            phone: '0102030405',
            selectedSlotId: (string) $appointment->id(),
            paidOnline: true,
            consentGiven: true,
        );
        $service->submitBookingStep($session, $input);

        self::assertSame(CheckoutState::PENDING_PAYMENT, $session->state());
        self::assertNotNull($session->heldAppointmentId());
        self::assertTrue($session->heldAppointmentId()->equals($appointment->id()));
    }

    public function testSubmitBookingStepRejectsExpiredOrUnavailableSlot(): void
    {
        $session = $this->freshSession();
        $session->setProjectId(new Ulid(), $this->clock->now());
        $session->setPropertyId(new Ulid(), $this->clock->now());
        $session->setMarking(CheckoutState::CART_CONFIGURED->value);

        // Appointment is AVAILABLE (not held) — invalid for form submission
        $appointment = new Appointment(
            startAt: $this->clock->now()->modify('+1 day'),
            endAt: $this->clock->now()->modify('+1 day +2 hours'),
        );

        $appointmentRepo = $this->createMock(AppointmentRepository::class);
        $appointmentRepo->method('findById')->willReturn($appointment);

        $service = $this->buildService(appointmentRepository: $appointmentRepo);

        $input = new BookingStepInput(
            firstName: 'Alice',
            lastName: 'Martin',
            email: 'alice@example.test',
            phone: '0102030405',
            selectedSlotId: (string) $appointment->id(),
            paidOnline: true,
            consentGiven: true,
        );

        $this->expectException(\DomainException::class);
        $service->submitBookingStep($session, $input);
    }

    // ----- helpers -----

    private function freshSession(): CheckoutSession
    {
        return new CheckoutSession(
            tokenHash: hash('sha256', 'tok'),
            createdAt: $this->clock->now(),
            expiresAt: $this->clock->now()->modify('+7 days'),
        );
    }

    private function projectInput(): ProjectStepInput
    {
        return new ProjectStepInput(
            projectType: ProjectType::SALE,
            propertyType: PropertyType::APARTMENT,
            street: '10 rue des Lilas',
            postalCode: '75011',
            city: 'Paris',
            country: 'France',
            surface: 60,
            constructionYear: 1975,
            roomCount: 3,
        );
    }

    private function makeDiagnostic(string $ref, string $name): Diagnostic
    {
        return new Diagnostic(
            reference: $ref,
            name: $name,
            description: 'desc',
            category: DiagnosticCategory::DPE,
            durationMinutes: 60,
            eligibilityMetadata: [],
            createdAt: $this->clock->now(),
        );
    }

    private function buildStateMachine(): CheckoutStateMachine
    {
        $builder = new DefinitionBuilder();
        $places = array_map(fn (CheckoutState $s) => $s->value, CheckoutState::cases());
        $builder->addPlaces($places);
        $builder->setInitialPlaces([CheckoutState::STARTED->value]);

        $happy = [
            [CheckoutTransition::COMPLETE_PROJECT, CheckoutState::STARTED, CheckoutState::PROJECT_COMPLETED],
            [CheckoutTransition::COMPLETE_PROPERTY, CheckoutState::PROJECT_COMPLETED, CheckoutState::PROPERTY_COMPLETED],
            [CheckoutTransition::COMPLETE_QUALIFICATION, CheckoutState::PROPERTY_COMPLETED, CheckoutState::QUALIFICATION_COMPLETED],
            [CheckoutTransition::CONFIGURE_CART, CheckoutState::QUALIFICATION_COMPLETED, CheckoutState::CART_CONFIGURED],
            [CheckoutTransition::SELECT_APPOINTMENT, CheckoutState::CART_CONFIGURED, CheckoutState::APPOINTMENT_SELECTED],
            [CheckoutTransition::COMPLETE_CUSTOMER_INFORMATION, CheckoutState::APPOINTMENT_SELECTED, CheckoutState::CUSTOMER_INFORMATION_COMPLETED],
            [CheckoutTransition::REQUEST_PAYMENT, CheckoutState::CUSTOMER_INFORMATION_COMPLETED, CheckoutState::PENDING_PAYMENT],
            [CheckoutTransition::COMPLETE, CheckoutState::PENDING_PAYMENT, CheckoutState::COMPLETED],
            [CheckoutTransition::COMPLETE, CheckoutState::CUSTOMER_INFORMATION_COMPLETED, CheckoutState::COMPLETED],
        ];
        foreach ($happy as [$t, $from, $to]) {
            $builder->addTransition(new Transition($t->value, $from->value, $to->value));
        }
        foreach (array_filter(CheckoutState::cases(), fn ($s) => !$s->isTerminal()) as $from) {
            $builder->addTransition(new Transition(CheckoutTransition::ABANDON->value, $from->value, CheckoutState::ABANDONED->value));
            $builder->addTransition(new Transition(CheckoutTransition::EXPIRE->value, $from->value, CheckoutState::EXPIRED->value));
        }

        $workflow = new StateMachine($builder->build(), new MethodMarkingStore(true, 'marking'), null, 'checkout');

        return new CheckoutStateMachine($workflow, $this->clock);
    }

    private function buildNoopOrderFactory(): OrderFactory
    {
        $factory = $this->createMock(OrderFactory::class);
        $factory->method('createFromCheckoutSession')
            ->willReturn($this->createMock(Order::class));

        return $factory;
    }

    private function buildPriceCalculator(): PriceCalculator
    {
        $rule = new PricingRule(
            version: 'v1',
            diagnosticId: new Ulid(),
            calculationType: CalculationType::FLAT,
            parameters: ['amount' => '100'],
            effectiveFrom: $this->clock->now()->modify('-1 day'),
        );
        $rules = $this->createMock(PricingRuleRepository::class);
        $rules->method('findApplicable')->willReturn($rule);

        return new PriceCalculator($rules, new VatCalculator('0.20'), new DiscountCalculator('0.05'));
    }

    private function buildService(
        ?ProjectRepository $projects = null,
        ?PropertyRepository $properties = null,
        ?CartRepository $carts = null,
        ?CartManager $cartManager = null,
        ?DiagnosticRepository $diagnostics = null,
        ?DiagnosticPackageRepository $packages = null,
        ?AppointmentRepository $appointmentRepository = null,
        ?OrderFactory $orderFactory = null,
    ): CheckoutWizardService {
        $em = $this->createMock(EntityManagerInterface::class);
        $em->method('flush');

        $priceCalc = $this->buildPriceCalculator();
        $packagePrices = new PackagePriceCalculator(
            $this->createMock(DiagnosticPackageItemRepository::class),
            $diagnostics ?? $this->createMock(DiagnosticRepository::class),
            $priceCalc,
        );
        $recalculator = new CartRecalculator(
            $diagnostics ?? $this->createMock(DiagnosticRepository::class),
            $packages ?? $this->createMock(DiagnosticPackageRepository::class),
            $priceCalc,
            $packagePrices,
        );
        $antiDup = new AntiDuplicateResolver();

        return new CheckoutWizardService(
            projects: $projects ?? $this->createMock(ProjectRepository::class),
            properties: $properties ?? $this->createMock(PropertyRepository::class),
            propertyNormalizer: new PropertyNormalizer(),
            carts: $carts ?? $this->createMock(CartRepository::class),
            cartManager: $cartManager ?? new CartManager($priceCalc, $packagePrices, $antiDup, $recalculator),
            diagnostics: $diagnostics ?? $this->createMock(DiagnosticRepository::class),
            packages: $packages ?? $this->createMock(DiagnosticPackageRepository::class),
            appointmentRepository: $appointmentRepository ?? $this->createMock(AppointmentRepository::class),
            orderFactory: $orderFactory ?? $this->buildNoopOrderFactory(),
            stateMachine: $this->buildStateMachine(),
            em: $em,
            clock: $this->clock,
        );
    }
}
