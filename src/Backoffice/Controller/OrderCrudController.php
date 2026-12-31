<?php

declare(strict_types=1);

namespace App\Backoffice\Controller;

use App\Appointment\Entity\Appointment;
use App\Appointment\Enum\AppointmentStatus;
use App\Appointment\Repository\AppointmentRepository;
use App\Order\Ademe\AdemeConsentService;
use App\Order\Entity\Order;
use App\Order\Enum\OrderPaymentStatus;
use App\Order\Enum\OrderStatus;
use App\Order\Notification\OrderEmailFactory;
use App\Order\Repository\OrderRepository;
use App\Order\Workflow\OrderWorkflow;
use App\Payment\Repository\PaymentRepository;
use App\Project\Entity\Project;
use App\Project\Repository\ProjectRepository;
use App\Property\Entity\Property;
use App\Property\Enum\ConstructionPeriod;
use App\Property\Repository\PropertyRepository;
use Doctrine\ORM\EntityManagerInterface;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminRoute;
use EasyCorp\Bundle\EasyAdminBundle\Config\Action;
use EasyCorp\Bundle\EasyAdminBundle\Config\Actions;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Context\AdminContext;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\ChoiceField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\FormField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\ChoiceFilter;
use EasyCorp\Bundle\EasyAdminBundle\Filter\DateTimeFilter;
use EasyCorp\Bundle\EasyAdminBundle\Router\AdminUrlGenerator;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Security\Http\Attribute\IsGranted;

/**
 * Back-office Commandes — aligné sur le modèle opérationnel SDI prod :
 * Donneur d'ordre, Bien, Ville, Total, Mode paiement, Statut (badges FR),
 * Payée (OUI/NON), RDV & Créneau, Consentement ADEME, vue Détail à onglets,
 * édition rapide Statut/Payée et Export CSV.
 */
#[IsGranted('ROLE_ADMIN')]
final class OrderCrudController extends AbstractCrudController
{
    /** @var array<string, ?Property> */
    private array $propertyCache = [];

    /** @var array<string, ?Project> */
    private array $projectCache = [];

    /** @var array<string, ?Appointment> */
    private array $appointmentCache = [];

    public function __construct(
        private readonly OrderWorkflow $orderWorkflow,
        private readonly AdemeConsentService $ademeConsent,
        private readonly AdminUrlGenerator $adminUrlGenerator,
        private readonly PropertyRepository $properties,
        private readonly ProjectRepository $projects,
        private readonly AppointmentRepository $appointments,
        private readonly OrderRepository $orders,
        private readonly PaymentRepository $payments,
        private readonly EntityManagerInterface $em,
        private readonly OrderEmailFactory $emailFactory,
        private readonly MailerInterface $mailer,
    ) {
    }

    public static function getEntityFqcn(): string
    {
        return Order::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Commande')
            ->setEntityLabelInPlural('Commandes')
            ->setDefaultSort(['createdAt' => 'DESC'])
            ->setSearchFields(['reference', 'customer.email', 'customer.firstName', 'customer.lastName'])
            ->setPaginatorPageSize(20)
            ->setPageTitle(Crud::PAGE_DETAIL, static fn (Order $o): string => 'Commande '.$o->reference())
            ->setPageTitle(Crud::PAGE_EDIT, static fn (Order $o): string => 'Modifier '.$o->reference());
    }

    public function configureFields(string $pageName): iterable
    {
        if (Crud::PAGE_EDIT === $pageName) {
            yield ChoiceField::new('status', 'Statut')
                ->setChoices($this->statusChoices());
            yield ChoiceField::new('paymentStatus', 'Statut paiement')
                ->setChoices([
                    'Payée (OUI)' => OrderPaymentStatus::PAID,
                    'Non payée / En attente (NON)' => OrderPaymentStatus::PENDING,
                    'En cours' => OrderPaymentStatus::PROCESSING,
                    'Remboursée' => OrderPaymentStatus::REFUNDED,
                    'Annulée' => OrderPaymentStatus::CANCELLED,
                ]);

            return;
        }

        if (Crud::PAGE_DETAIL === $pageName) {
            yield FormField::addTab('Commande');
            yield TextField::new('reference', 'Référence');
            yield TextField::new('statusBadge', 'Statut')->setVirtual(true)->setValue('')->renderAsHtml()
                ->formatValue(fn ($v, Order $o) => $this->renderStatusBadge($o));
            yield TextField::new('paidBadge', 'Payée')->setVirtual(true)->setValue('')->renderAsHtml()
                ->formatValue(fn ($v, Order $o) => $this->renderPaidBadge($o));
            yield TextField::new('paymentModeCol', 'Mode paiement')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => $o->paymentModeLabel());
            yield TextField::new('itemsSummary', 'Prestations commandées')->setVirtual(true)->setValue('')->renderAsHtml()
                ->formatValue(fn ($v, Order $o) => $this->renderItemsHtml($o));
            yield TextField::new('subtotalCol', 'Sous-total')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => $this->formatEur($o->subtotal()->amount));
            yield TextField::new('discountCol', 'Remise')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => '− '.$this->formatEur($o->discount()->amount));
            yield TextField::new('totalCol', 'Total TTC')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => $this->formatEur($o->total()->amount));
            yield TextField::new('ademeBadge', 'Consentement ADEME')->setVirtual(true)->setValue('')->renderAsHtml()
                ->formatValue(fn ($v, Order $o) => $this->renderAdemeDetail($o));
            yield TextField::new('cgvBadge', 'Acceptation CGV')->setVirtual(true)->setValue('')->renderAsHtml()
                ->formatValue(fn ($v, Order $o) => $this->renderCgvDetail($o));
            yield DateTimeField::new('createdAt', 'Créée le')->setFormat('dd/MM/yyyy HH:mm');

            yield FormField::addTab('Bien & Projet');
            yield TextField::new('projectTypeCol', 'Projet')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => $this->projectFor($o)?->type()->label() ?? '—');
            yield TextField::new('propertySummaryCol', 'Type de bien')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => $this->formatProperty($o));
            yield TextField::new('constructionCol', 'Période de construction')->setVirtual(true)->setValue('')
                ->formatValue(function ($v, Order $o) {
                    $year = $this->propertyFor($o)?->constructionYear();

                    return null !== $year ? ConstructionPeriod::fromYear($year)->longLabel() : '—';
                });
            yield TextField::new('propertyAddressCol', 'Adresse du bien')->setVirtual(true)->setValue('')->renderAsHtml()
                ->formatValue(function ($v, Order $o) {
                    $addr = $this->propertyFor($o)?->address();
                    if (null === $addr) {
                        return '—';
                    }
                    $lines = [htmlspecialchars($addr->street, ENT_QUOTES)];
                    if (null !== $addr->complement && '' !== $addr->complement) {
                        $lines[] = htmlspecialchars($addr->complement, ENT_QUOTES);
                    }
                    $lines[] = htmlspecialchars(trim($addr->postalCode.' '.$addr->city), ENT_QUOTES);

                    return implode('<br>', $lines);
                });

            yield FormField::addTab("Donneur d'ordre");
            yield TextField::new('customerNameCol', 'Nom complet')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => $this->formatCustomerName($o));
            yield TextField::new('customerEmailCol', 'E-mail')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => $o->customer()?->email() ?? '—');
            yield TextField::new('customerPhoneCol', 'Téléphone')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => $o->customer()?->phone() ?? '—');

            yield FormField::addTab('Rendez-vous');
            yield TextField::new('slotBadgeCol', 'État du créneau')->setVirtual(true)->setValue('')->renderAsHtml()
                ->formatValue(fn ($v, Order $o) => $this->renderSlotBadge($o));
            yield TextField::new('rdvDateCol', 'Date & créneau')->setVirtual(true)->setValue('')
                ->formatValue(function ($v, Order $o) {
                    $appt = $this->appointmentFor($o);
                    if (null === $appt) {
                        return 'Non planifié';
                    }

                    return sprintf(
                        '%s de %s à %s',
                        $appt->startAt()->format('d/m/Y'),
                        $appt->startAt()->format('H\hi'),
                        $appt->endAt()->format('H\hi'),
                    );
                });
            yield TextField::new('rdvLocationCol', 'Lieu d’intervention')->setVirtual(true)->setValue('')
                ->formatValue(fn ($v, Order $o) => $this->appointmentFor($o)?->location() ?? '—');

            return;
        }

        // ── PAGE_INDEX : 12 colonnes alignées SDI prod ──────────────────
        yield TextField::new('reference', 'Référence');
        yield TextField::new('customerCol', "Donneur d'ordre")->setVirtual(true)->setValue('')->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $this->formatCustomerName($o));
        yield TextField::new('propertyCol', 'Bien')->setVirtual(true)->setValue('')->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $this->formatProperty($o));
        yield TextField::new('cityCol', 'Ville')->setVirtual(true)->setValue('')->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $this->formatCity($o));
        yield TextField::new('total', 'Total')
            ->formatValue(fn ($v, Order $o) => $this->formatEur($o->total()->amount));
        yield TextField::new('paymentModeCol', 'Mode paiement')->setVirtual(true)->setValue('')->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $o->paymentModeLabel());
        yield TextField::new('statusBadge', 'Statut')->setVirtual(true)->setValue('')->renderAsHtml()->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $this->renderStatusBadge($o));
        yield TextField::new('paidBadge', 'Payée')->setVirtual(true)->setValue('')->renderAsHtml()->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $this->renderPaidBadge($o));
        yield DateTimeField::new('createdAt', 'Créée le')->setFormat('dd/MM/yyyy HH:mm');
        yield TextField::new('rdvCol', 'RDV le')->setVirtual(true)->setValue('')->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $this->appointmentFor($o)?->startAt()->format('d/m/Y H:i') ?? '—');
        yield TextField::new('slotBadge', 'Créneau')->setVirtual(true)->setValue('')->renderAsHtml()->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $this->renderSlotBadge($o));
        yield TextField::new('assainCol', 'RDV assain.')->setVirtual(true)->setValue('')->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $o->assainissementStartAt()?->format('d/m/Y H:i') ?? 'Aucun(e)');
        yield TextField::new('ademeBadge', 'Consent. ADEME')->setVirtual(true)->setValue('')->renderAsHtml()->setSortable(false)
            ->formatValue(fn ($v, Order $o) => $this->renderAdemeBadge($o));
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters
            ->add(ChoiceFilter::new('status', 'Statut')->setChoices($this->statusChoices()))
            ->add(ChoiceFilter::new('paymentStatus', 'Payée')->setChoices([
                'Payée (OUI)' => OrderPaymentStatus::PAID->value,
                'Non payée (NON)' => OrderPaymentStatus::PENDING->value,
                'Remboursée' => OrderPaymentStatus::REFUNDED->value,
            ]))
            ->add(DateTimeFilter::new('createdAt', 'Créée le'));
    }

    public function configureActions(Actions $actions): Actions
    {
        $exportCsv = Action::new('exportCsv', 'Export CSV', 'fa fa-file-csv')
            ->linkToCrudAction('exportCsv')
            ->createAsGlobalAction()
            ->setCssClass('btn btn-secondary');

        $confirmAction = Action::new('confirmOrder', 'Confirmer', 'fa fa-check')
            ->linkToCrudAction('confirmOrder')
            ->displayIf(static fn (Order $o) => in_array(
                $o->status(),
                [OrderStatus::DRAFT, OrderStatus::PENDING_CONFIRMATION, OrderStatus::PENDING_PAYMENT],
                true
            ));

        $cancelAction = Action::new('cancelOrder', 'Annuler', 'fa fa-ban')
            ->linkToCrudAction('cancelOrder')
            ->displayIf(static fn (Order $o) => !$o->status()->isTerminal())
            ->setCssClass('text-danger');

        $confirmSlotAction = Action::new('confirmSlot', 'Fixer le créneau', 'fa fa-calendar-check')
            ->linkToCrudAction('confirmSlot')
            ->displayIf(static fn (Order $o) => !$o->status()->isTerminal());

        $ademePdfAction = Action::new('downloadAdemePdf', 'PDF ADEME', 'fa fa-file-signature')
            ->linkToCrudAction('downloadAdemePdf')
            ->setHtmlAttributes(['target' => '_blank'])
            ->displayIf(static fn (Order $o) => $o->hasAdemeConsentAnswer());

        return $actions
            ->add(Crud::PAGE_INDEX, $exportCsv)
            ->add(Crud::PAGE_INDEX, Action::DETAIL)
            ->add(Crud::PAGE_INDEX, $confirmSlotAction)
            ->add(Crud::PAGE_INDEX, $confirmAction)
            ->add(Crud::PAGE_INDEX, $ademePdfAction)
            ->add(Crud::PAGE_INDEX, $cancelAction)
            ->add(Crud::PAGE_DETAIL, $confirmSlotAction)
            ->add(Crud::PAGE_DETAIL, $confirmAction)
            ->add(Crud::PAGE_DETAIL, $ademePdfAction)
            ->add(Crud::PAGE_DETAIL, $cancelAction)
            ->update(Crud::PAGE_INDEX, Action::DETAIL, static fn (Action $a) => $a->setLabel('Consulter'))
            ->update(Crud::PAGE_INDEX, Action::EDIT, static fn (Action $a) => $a->setLabel('Éditer'))
            ->disable(Action::NEW)
            ->add(Crud::PAGE_INDEX, Action::DELETE)
            ->add(Crud::PAGE_DETAIL, Action::DELETE)
            ->update(Crud::PAGE_INDEX, Action::DELETE, static fn (Action $a) => $a->setLabel('Supprimer')->setCssClass('text-danger'))
            ->update(Crud::PAGE_DETAIL, Action::DELETE, static fn (Action $a) => $a->setLabel('Supprimer la commande')->setCssClass('btn btn-danger'));
    }

    public function deleteEntity(EntityManagerInterface $entityManager, mixed $entityInstance): void
    {
        if (!$entityInstance instanceof Order) {
            parent::deleteEntity($entityManager, $entityInstance);

            return;
        }

        // Supprimer les paiements liés
        foreach ($this->payments->findByOrderId($entityInstance->id()) as $payment) {
            $entityManager->remove($payment);
        }

        // Supprimer le rendez-vous lié
        $appointment = $this->appointments->findByOrderId($entityInstance->id());
        if (null !== $appointment) {
            $entityManager->remove($appointment);
        }

        // Supprimer la commande (cascade : order_items)
        $entityManager->remove($entityInstance);
        $entityManager->flush();
    }

    #[AdminRoute('/order/export-csv', name: 'order_export_csv')]
    public function exportCsv(): Response
    {
        $orders = $this->orders->findBy([], ['createdAt' => 'DESC']);

        $response = new StreamedResponse(function () use ($orders): void {
            $out = fopen('php://output', 'w');
            if (false === $out) {
                return;
            }
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'Référence',
                "Donneur d'ordre",
                'Email',
                'Téléphone',
                'Bien',
                'Ville',
                'Total TTC (€)',
                'Mode paiement',
                'Statut',
                'Payée',
                'Créée le',
                'RDV le',
                'Créneau',
                'Consentement ADEME',
            ], ';');

            foreach ($orders as $o) {
                $appt = $this->appointmentFor($o);
                fputcsv($out, [
                    $o->reference(),
                    $this->formatCustomerName($o),
                    $o->customer()?->email() ?? '',
                    $o->customer()?->phone() ?? '',
                    $this->formatProperty($o),
                    $this->formatCity($o),
                    number_format((float) $o->total()->amount, 2, ',', ''),
                    $o->paymentModeLabel(),
                    $o->status()->label(),
                    $o->isPaid() ? 'OUI' : 'NON',
                    $o->createdAt()->format('d/m/Y H:i'),
                    $appt?->startAt()->format('d/m/Y H:i') ?? '',
                    $this->slotStatusLabel($appt),
                    match ($o->ademeConsent()) {
                        true => 'Consenti',
                        false => 'Refusé',
                        null => $o->requiresAdemeConsent() ? 'En attente' : 'Non requis',
                    },
                ], ';');
            }
            fclose($out);
        });

        $response->headers->set('Content-Type', 'text/csv; charset=UTF-8');
        $response->headers->set('Content-Disposition', sprintf('attachment; filename="commandes-%s.csv"', date('Ymd-His')));

        return $response;
    }

    #[AdminRoute('/order/{entityId}/confirm', name: 'order_confirm')]
    public function confirmOrder(AdminContext $context): Response
    {
        /** @var Order $order */
        $order = $context->getEntity()->getInstance();

        if ($this->orderWorkflow->can($order, 'confirm')) {
            $this->orderWorkflow->confirm($order);
            $this->addFlash('success', sprintf('Commande %s confirmée.', $order->reference()));
        } else {
            $this->addFlash('warning', sprintf('Commande %s : transition "confirm" impossible depuis "%s".', $order->reference(), $order->status()->label()));
        }

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/order/{entityId}/cancel', name: 'order_cancel')]
    public function cancelOrder(AdminContext $context): Response
    {
        /** @var Order $order */
        $order = $context->getEntity()->getInstance();

        if ($this->orderWorkflow->can($order, 'cancel')) {
            $this->orderWorkflow->cancel($order);
            $this->addFlash('success', sprintf('Commande %s annulée.', $order->reference()));
        } else {
            $this->addFlash('warning', sprintf('Commande %s : transition "cancel" impossible depuis "%s".', $order->reference(), $order->status()->label()));
        }

        return $this->redirect(
            $this->adminUrlGenerator->setController(self::class)->setAction(Crud::PAGE_INDEX)->generateUrl()
        );
    }

    #[AdminRoute('/order/{entityId}/confirm-slot', name: 'order_confirm_slot')]
    public function confirmSlot(AdminContext $context, Request $request): Response
    {
        /** @var Order $order */
        $order = $context->getEntity()->getInstance();
        $appointment = $this->appointmentFor($order);

        $timeSlots = [
            ['start' => '09:30', 'end' => '13:30', 'label' => '09h30 – 13h30'],
            ['start' => '13:30', 'end' => '17:30', 'label' => '13h30 – 17h30'],
        ];

        $backUrl = $this->adminUrlGenerator
            ->setController(self::class)
            ->setAction(Crud::PAGE_INDEX)
            ->generateUrl();

        if ($request->isMethod('POST')) {
            if (!$this->isCsrfTokenValid('confirm-slot-'.$order->id(), (string) $request->request->get('_token'))) {
                $this->addFlash('danger', 'Jeton CSRF invalide.');

                return $this->redirect($backUrl);
            }

            $choice = (string) $request->request->get('slot_choice', 'custom');
            $startAt = null;
            $endAt = null;

            if ('custom' !== $choice && ctype_digit($choice)) {
                $requested = $order->requestedSlots();
                $idx = (int) $choice;
                if (isset($requested[$idx])) {
                    $startAt = new \DateTimeImmutable($requested[$idx]['date'].' '.$requested[$idx]['start']);
                    $endAt = new \DateTimeImmutable($requested[$idx]['date'].' '.$requested[$idx]['end']);
                }
            }

            if (null === $startAt) {
                $customDate = trim((string) $request->request->get('custom_date', ''));
                $customSlotIdx = (int) $request->request->get('custom_slot', 0);
                $win = $timeSlots[$customSlotIdx] ?? $timeSlots[0];
                if ('' !== $customDate) {
                    $startAt = new \DateTimeImmutable($customDate.' '.$win['start']);
                    $endAt = new \DateTimeImmutable($customDate.' '.$win['end']);
                }
            }

            if (null === $startAt || null === $endAt) {
                $this->addFlash('danger', 'Veuillez choisir une date valide.');
            } else {
                if (null !== $appointment) {
                    $appointment->reschedule($startAt, $endAt);
                }
                $order->markSlotConfirmed(true);
                $this->em->flush();

                $notify = (bool) $request->request->get('notify_customer');
                $adminMsg = trim((string) $request->request->get('admin_message', ''));
                if ($notify && null !== $order->customer()) {
                    $email = $this->emailFactory->slotConfirmed($order, $startAt, $endAt, '' !== $adminMsg ? $adminMsg : null);
                    $this->mailer->send($email);
                }

                $this->addFlash('success', sprintf(
                    'Créneau fixé au %s (%s–%s) pour la commande %s%s.',
                    $startAt->format('d/m/Y'),
                    $startAt->format('H\hi'),
                    $endAt->format('H\hi'),
                    $order->reference(),
                    $notify ? ' et e-mail de confirmation envoyé' : '',
                ));

                return $this->redirect($backUrl);
            }
        }

        return $this->render('admin/order/confirm_slot.html.twig', [
            'order' => $order,
            'appointment' => $appointment,
            'time_slots' => $timeSlots,
            'back_url' => $backUrl,
        ]);
    }

    #[AdminRoute('/order/{entityId}/ademe-pdf', name: 'order_ademe_pdf')]
    public function downloadAdemePdf(AdminContext $context): Response
    {
        /** @var Order $order */
        $order = $context->getEntity()->getInstance();
        $pdfData = $this->ademeConsent->pdfFor($order);
        if (null === $pdfData) {
            throw $this->createNotFoundException('Aucun consentement ADEME enregistré pour cette commande.');
        }

        return new Response($pdfData[0], Response::HTTP_OK, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => sprintf('attachment; filename="%s"', $pdfData[1]),
        ]);
    }

    // ── Helpers de résolution & rendu ───────────────────────────────────

    private function propertyFor(Order $order): ?Property
    {
        $key = (string) $order->propertyId();
        if (!array_key_exists($key, $this->propertyCache)) {
            $this->propertyCache[$key] = $this->properties->findById($order->propertyId());
        }

        return $this->propertyCache[$key];
    }

    private function projectFor(Order $order): ?Project
    {
        $key = (string) $order->projectId();
        if (!array_key_exists($key, $this->projectCache)) {
            $this->projectCache[$key] = $this->projects->findById($order->projectId());
        }

        return $this->projectCache[$key];
    }

    private function appointmentFor(Order $order): ?Appointment
    {
        $id = $order->appointmentId();
        if (null === $id) {
            return null;
        }
        $key = (string) $id;
        if (!array_key_exists($key, $this->appointmentCache)) {
            $this->appointmentCache[$key] = $this->appointments->findById($id);
        }

        return $this->appointmentCache[$key];
    }

    private function formatCustomerName(Order $order): string
    {
        $c = $order->customer();
        if (null === $c) {
            return '—';
        }
        $name = trim(($c->firstName() ?? '').' '.($c->lastName() ?? ''));

        return '' !== $name ? $name : $c->email();
    }

    private function formatProperty(Order $order): string
    {
        $p = $this->propertyFor($order);
        if (null === $p) {
            return '—';
        }
        $label = $p->type()->label();
        if (null !== $p->surface()) {
            $label .= ' · '.$p->surface().' m²';
        }

        return $label;
    }

    private function formatCity(Order $order): string
    {
        $addr = $this->propertyFor($order)?->address();
        if (null === $addr) {
            return '—';
        }

        return trim($addr->postalCode.' '.$addr->city);
    }

    private function formatEur(string $amount): string
    {
        return number_format((float) $amount, 2, ',', "\u{202F}")."\u{00A0}€";
    }

    private function renderStatusBadge(Order $order): string
    {
        $variant = $order->status()->badgeVariant();
        $label = htmlspecialchars($order->status()->label(), ENT_QUOTES);

        return sprintf('<span class="badge badge-%s">%s</span>', $variant, $label);
    }

    private function renderPaidBadge(Order $order): string
    {
        return $order->isPaid()
            ? '<span class="badge badge-primary">OUI</span>'
            : '<span class="badge badge-secondary">NON</span>';
    }

    private function renderSlotBadge(Order $order): string
    {
        if ($order->isSlotConfirmed()) {
            return '<span class="badge badge-success">Créneau confirmé</span>';
        }
        $appt = $this->appointmentFor($order);
        if (null !== $appt && AppointmentStatus::CANCELLED === $appt->status()) {
            return '<span class="badge badge-danger">Annulé</span>';
        }
        if ([] !== $order->requestedSlots() || null !== $appt) {
            return '<span class="badge badge-warning">Créneau à arbitrer</span>';
        }

        return '<span class="badge badge-secondary">Aucun</span>';
    }

    private function slotStatusLabel(?Appointment $appt): string
    {
        if (null === $appt) {
            return 'Aucun';
        }

        return match ($appt->status()) {
            AppointmentStatus::CONFIRMED, AppointmentStatus::RESCHEDULED, AppointmentStatus::COMPLETED => 'Créneau confirmé',
            AppointmentStatus::CANCELLED => 'Annulé',
            default => 'Créneau à arbitrer',
        };
    }

    private function renderAdemeBadge(Order $order): string
    {
        return match ($order->ademeConsent()) {
            true => '<span class="badge badge-success">Consenti</span>',
            false => '<span class="badge badge-secondary">Refusé</span>',
            null => $order->requiresAdemeConsent()
                ? '<span class="badge badge-warning">En attente</span>'
                : '<span class="text-muted">—</span>',
        };
    }

    private function renderCgvDetail(Order $order): string
    {
        if (!$order->cgvAccepted()) {
            return '<span class="badge badge-danger">Non acceptées</span>';
        }

        return sprintf(
            '<span class="badge badge-success">Acceptées</span> <small class="text-muted">(%s · v.%s · IP %s)</small>',
            null !== $order->cgvAcceptedAt() ? $order->cgvAcceptedAt()->format('d/m/Y H:i:s') : '—',
            htmlspecialchars((string) $order->cgvVersion(), ENT_QUOTES),
            htmlspecialchars((string) $order->cgvAcceptedIp(), ENT_QUOTES),
        );
    }

    private function renderAdemeDetail(Order $order): string
    {
        $badge = $this->renderAdemeBadge($order);
        if (null === $order->ademeConsentAt()) {
            return $badge;
        }

        return sprintf(
            '%s <small class="text-muted">(%s · %s · IP %s)</small>',
            $badge,
            $order->ademeConsentAt()->format('d/m/Y H:i'),
            htmlspecialchars((string) $order->ademeConsentChannel(), ENT_QUOTES),
            htmlspecialchars((string) $order->ademeConsentIp(), ENT_QUOTES),
        );
    }

    private function renderItemsHtml(Order $order): string
    {
        $rows = [];
        foreach ($order->items() as $item) {
            $rows[] = sprintf(
                '<li><strong>%s</strong> — %s</li>',
                htmlspecialchars($item->label(), ENT_QUOTES),
                $this->formatEur($item->unitPrice()->amount),
            );
        }

        return [] === $rows ? '—' : '<ul style="margin:0;padding-left:1.25rem;">'.implode('', $rows).'</ul>';
    }

    /** @return array<string, OrderStatus> */
    private function statusChoices(): array
    {
        $choices = [];
        foreach (OrderStatus::cases() as $case) {
            $choices[$case->label()] = $case;
        }

        return $choices;
    }
}
