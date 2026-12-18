package fr.qualitydiag.api.booking;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class AvailabilityService {

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");
    private static final int BOOKING_LEAD_HOURS = 2;

    public record AvailableSlot(UUID diagnosticianId, LocalDate date, LocalTime start, LocalTime end) {}

    public record DayAvailability(LocalDate date, List<SlotDto> slots) {}

    public record SlotDto(String start, String end, boolean available) {}

    private final DiagnosticianRepository diagnosticianRepository;
    private final AvailabilityRuleRepository availabilityRuleRepository;
    private final BlockedSlotRepository blockedSlotRepository;
    private final BookingHoldRepository bookingHoldRepository;
    private final BookingRepository bookingRepository;

    public AvailabilityService(DiagnosticianRepository diagnosticianRepository,
                               AvailabilityRuleRepository availabilityRuleRepository,
                               BlockedSlotRepository blockedSlotRepository,
                               BookingHoldRepository bookingHoldRepository,
                               BookingRepository bookingRepository) {
        this.diagnosticianRepository = diagnosticianRepository;
        this.availabilityRuleRepository = availabilityRuleRepository;
        this.blockedSlotRepository = blockedSlotRepository;
        this.bookingHoldRepository = bookingHoldRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public List<DayAvailability> getAvailability(LocalDate from, LocalDate to) {
        List<Diagnostician> activeDiagnosticians = diagnosticianRepository.findAllByIsActiveTrueOrderByFullNameAsc();
        OffsetDateTime now = OffsetDateTime.now();
        LocalTime nowTime = now.toLocalTime();
        LocalDate today = now.toLocalDate();

        List<DayAvailability> result = new ArrayList<>();

        for (LocalDate date = from; !date.isAfter(to); date = date.plusDays(1)) {
            int isoDow = date.getDayOfWeek().getValue(); // 1=Monday … 7=Sunday
            List<SlotDto> daySlots = new ArrayList<>();

            for (Diagnostician diag : activeDiagnosticians) {
                List<AvailabilityRule> rules = availabilityRuleRepository
                        .findAllByDiagnosticianIdAndIsActiveTrue(diag.getId());

                for (AvailabilityRule rule : rules) {
                    if (rule.getDayOfWeek() != isoDow) continue;

                    // Active holds for this diagnostician on this date
                    List<BookingHold> holds = bookingHoldRepository
                            .findAllByDiagnosticianIdAndSlotDateBetweenAndExpiresAtAfter(
                                    diag.getId(), date, date, now);

                    // Confirmed bookings for this diagnostician on this date
                    List<Booking> bookings = bookingRepository
                            .findAllByDiagnosticianIdAndSlotDateBetween(diag.getId(), date, date);

                    // Blocked slots for this diagnostician on this date
                    List<BlockedSlot> blocked = blockedSlotRepository
                            .findAllByDiagnosticianIdAndBlockedDateBetween(diag.getId(), date, date);

                    // Generate candidate slots
                    LocalTime cursor = rule.getStartTime();
                    int duration = rule.getSlotDurationMinutes();

                    while (!cursor.plusMinutes(duration).isAfter(rule.getEndTime())) {
                        LocalTime slotEnd = cursor.plusMinutes(duration);

                        boolean available = true;

                        // For today: skip slots that start within the next 2 hours
                        if (date.equals(today) && cursor.isBefore(nowTime.plusHours(BOOKING_LEAD_HOURS))) {
                            available = false;
                        }

                        if (available && overlapsAnyHold(cursor, slotEnd, holds)) {
                            available = false;
                        }

                        if (available && overlapsAnyBooking(cursor, slotEnd, bookings)) {
                            available = false;
                        }

                        if (available && overlapsAnyBlock(cursor, slotEnd, blocked)) {
                            available = false;
                        }

                        daySlots.add(new SlotDto(
                                cursor.format(TIME_FMT),
                                slotEnd.format(TIME_FMT),
                                available
                        ));

                        cursor = slotEnd;
                    }
                }
            }

            result.add(new DayAvailability(date, daySlots));
        }

        return result;
    }

    // ── Overlap helpers ──────────────────────────────────────────────────────

    private boolean overlapsAnyHold(LocalTime start, LocalTime end, List<BookingHold> holds) {
        for (BookingHold h : holds) {
            if (overlaps(start, end, h.getSlotStart(), h.getSlotEnd())) return true;
        }
        return false;
    }

    private boolean overlapsAnyBooking(LocalTime start, LocalTime end, List<Booking> bookings) {
        for (Booking b : bookings) {
            if ("CANCELLED".equals(b.getStatus())) continue;
            if (overlaps(start, end, b.getSlotStart(), b.getSlotEnd())) return true;
        }
        return false;
    }

    private boolean overlapsAnyBlock(LocalTime start, LocalTime end, List<BlockedSlot> blocks) {
        for (BlockedSlot bs : blocks) {
            // NULL start/end means full-day block
            if (bs.getStartTime() == null || bs.getEndTime() == null) return true;
            if (overlaps(start, end, bs.getStartTime(), bs.getEndTime())) return true;
        }
        return false;
    }

    /**
     * Returns true if [aStart, aEnd) overlaps [bStart, bEnd).
     * Slots are half-open intervals so touching endpoints do not overlap.
     */
    private boolean overlaps(LocalTime aStart, LocalTime aEnd,
                              LocalTime bStart, LocalTime bEnd) {
        return aStart.isBefore(bEnd) && bStart.isBefore(aEnd);
    }
}
