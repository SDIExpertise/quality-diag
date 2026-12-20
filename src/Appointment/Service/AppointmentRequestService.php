<?php

declare(strict_types=1);

namespace App\Appointment\Service;

use App\Appointment\Dto\PreferredSlot;
use App\Appointment\Entity\Appointment;
use App\Appointment\Entity\AppointmentProposal;
use App\Appointment\Entity\AppointmentRequest;
use App\Appointment\Repository\AppointmentProposalRepository;
use App\Appointment\Repository\AppointmentRepository;
use App\Appointment\Repository\AppointmentRequestRepository;
use Symfony\Component\Uid\Ulid;

final class AppointmentRequestService
{
    public function __construct(
        private readonly AppointmentRequestRepository  $requestRepo,
        private readonly AppointmentProposalRepository $proposalRepo,
        private readonly AppointmentRepository         $appointmentRepo,
    ) {}

    /**
     * Step 1 — client submits preferred slots.
     *
     * @param PreferredSlot[] $slots
     */
    public function create(Ulid $customerId, array $slots, ?Ulid $orderId = null): AppointmentRequest
    {
        $request = new AppointmentRequest($customerId, $slots, $orderId);
        $this->requestRepo->save($request, flush: true);

        return $request;
    }

    public function attachOrder(AppointmentRequest $request, Ulid $orderId): void
    {
        $request->attachOrder($orderId);
        $this->requestRepo->save($request, flush: true);
    }

    /**
     * Step 2 — planning team creates a proposal.
     */
    public function addProposal(
        AppointmentRequest $request,
        \DateTimeImmutable $start,
        \DateTimeImmutable $end,
    ): AppointmentProposal {
        $proposal = new AppointmentProposal($request->id(), $start, $end);
        $this->proposalRepo->save($proposal, flush: true);

        return $proposal;
    }

    /**
     * Step 3 — planning team sends the proposal to the client.
     */
    public function sendProposal(AppointmentProposal $proposal, AppointmentRequest $request): void
    {
        $proposal->send();
        $request->markProposalSent();

        $this->proposalRepo->save($proposal);
        $this->requestRepo->save($request, flush: true);
    }

    /**
     * Step 4a — client accepts the proposal → Appointment is created.
     */
    public function acceptProposal(AppointmentProposal $proposal, AppointmentRequest $request): Appointment
    {
        $proposal->accept();
        $request->confirm();

        $appointment = new Appointment(
            $proposal->proposedStartAt(),
            $proposal->proposedEndAt(),
            $request->orderId(),
        );

        $this->proposalRepo->save($proposal);
        $this->requestRepo->save($request);
        $this->appointmentRepo->save($appointment, flush: true);

        return $appointment;
    }

    /**
     * Step 4b — client refuses the proposal → request goes back to pending.
     */
    public function refuseProposal(AppointmentProposal $proposal, AppointmentRequest $request): void
    {
        $proposal->refuse();
        $request->resetToPendingProposal();

        $this->proposalRepo->save($proposal);
        $this->requestRepo->save($request, flush: true);
    }

    public function cancelRequest(AppointmentRequest $request): void
    {
        $request->cancel();
        $this->requestRepo->save($request, flush: true);
    }
}
