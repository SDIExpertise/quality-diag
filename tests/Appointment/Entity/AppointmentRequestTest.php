<?php

declare(strict_types=1);

namespace App\Tests\Appointment\Entity;

use App\Appointment\Dto\PreferredSlot;
use App\Appointment\Entity\AppointmentRequest;
use App\Appointment\Enum\AppointmentRequestStatus;
use App\Appointment\Enum\PreferredTimeRange;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Uid\Ulid;

final class AppointmentRequestTest extends TestCase
{
    /** @return PreferredSlot[] */
    private static function makeSlots(): array
    {
        return [
            new PreferredSlot('2027-03-15', PreferredTimeRange::MORNING),
            new PreferredSlot('2027-03-16', PreferredTimeRange::AFTERNOON, 'Après 14h si possible'),
            new PreferredSlot('2027-03-17', PreferredTimeRange::FULL_DAY),
        ];
    }

    public function testDefaultsOnConstruction(): void
    {
        $customerId = new Ulid();
        $request    = new AppointmentRequest($customerId, self::makeSlots());

        self::assertInstanceOf(Ulid::class, $request->id());
        self::assertTrue($customerId->equals($request->customerId()));
        self::assertNull($request->orderId());
        self::assertSame(AppointmentRequestStatus::PENDING_PROPOSAL, $request->status());
        self::assertNull($request->internalComment());
        self::assertInstanceOf(\DateTimeImmutable::class, $request->createdAt());
        self::assertInstanceOf(\DateTimeImmutable::class, $request->updatedAt());
    }

    public function testConstructionWithOrderId(): void
    {
        $orderId = new Ulid();
        $request = new AppointmentRequest(new Ulid(), self::makeSlots(), $orderId);

        self::assertTrue($orderId->equals($request->orderId()));
    }

    public function testPreferredSlotsRoundtrip(): void
    {
        $request = new AppointmentRequest(new Ulid(), self::makeSlots());
        $slots   = $request->preferredSlots();

        self::assertCount(3, $slots);
        self::assertSame('2027-03-15', $slots[0]->date);
        self::assertSame(PreferredTimeRange::MORNING, $slots[0]->timeRange);
        self::assertNull($slots[0]->comment);

        self::assertSame('2027-03-16', $slots[1]->date);
        self::assertSame(PreferredTimeRange::AFTERNOON, $slots[1]->timeRange);
        self::assertSame('Après 14h si possible', $slots[1]->comment);
    }

    public function testAttachOrder(): void
    {
        $request = new AppointmentRequest(new Ulid(), self::makeSlots());
        $orderId = new Ulid();

        $request->attachOrder($orderId);

        self::assertTrue($orderId->equals($request->orderId()));
    }

    public function testMarkProposalSent(): void
    {
        $request = new AppointmentRequest(new Ulid(), self::makeSlots());
        $request->markProposalSent();

        self::assertSame(AppointmentRequestStatus::PROPOSAL_SENT, $request->status());
    }

    public function testConfirm(): void
    {
        $request = new AppointmentRequest(new Ulid(), self::makeSlots());
        $request->markProposalSent();
        $request->confirm();

        self::assertSame(AppointmentRequestStatus::CONFIRMED, $request->status());
    }

    public function testResetToPendingProposal(): void
    {
        $request = new AppointmentRequest(new Ulid(), self::makeSlots());
        $request->markProposalSent();
        $request->resetToPendingProposal();

        self::assertSame(AppointmentRequestStatus::PENDING_PROPOSAL, $request->status());
    }

    public function testCancel(): void
    {
        $request = new AppointmentRequest(new Ulid(), self::makeSlots());
        $request->cancel();

        self::assertSame(AppointmentRequestStatus::CANCELLED, $request->status());
    }

    public function testAddInternalComment(): void
    {
        $request = new AppointmentRequest(new Ulid(), self::makeSlots());
        $request->addInternalComment('Propriétaire disponible uniquement le matin.');

        self::assertSame('Propriétaire disponible uniquement le matin.', $request->internalComment());
    }

    public function testUpdatePreferredSlots(): void
    {
        $request  = new AppointmentRequest(new Ulid(), self::makeSlots());
        $newSlots = [new PreferredSlot('2027-04-01', PreferredTimeRange::MORNING)];

        $request->updatePreferredSlots($newSlots);

        self::assertCount(1, $request->preferredSlots());
        self::assertSame('2027-04-01', $request->preferredSlots()[0]->date);
    }

    public function testUpdatedAtChangesOnMutation(): void
    {
        $request  = new AppointmentRequest(new Ulid(), self::makeSlots());
        $before   = $request->updatedAt();

        // Ensure at least 1 µs difference
        usleep(1000);
        $request->addInternalComment('Test');

        self::assertGreaterThan($before, $request->updatedAt());
    }

    public function testEachRequestHasUniqueId(): void
    {
        $customerId = new Ulid();
        $a          = new AppointmentRequest($customerId, self::makeSlots());
        $b          = new AppointmentRequest($customerId, self::makeSlots());

        self::assertFalse($a->id()->equals($b->id()));
    }
}
