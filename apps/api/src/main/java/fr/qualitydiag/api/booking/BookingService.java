package fr.qualitydiag.api.booking;

import fr.qualitydiag.api.notification.email.EmailService;
import fr.qualitydiag.api.notification.email.EmailTemplates;
import fr.qualitydiag.api.quotesession.QuoteSession;
import fr.qualitydiag.api.quotesession.QuoteSessionRepository;
import fr.qualitydiag.api.quotesession.QuoteSessionStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.Year;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

@Service
public class BookingService {

    private static final int HOLD_TTL_MINUTES = 10;

    private final BookingHoldRepository bookingHoldRepository;
    private final BookingRepository bookingRepository;
    private final DiagnosticianRepository diagnosticianRepository;
    private final QuoteSessionRepository quoteSessionRepository;
    private final AvailabilityService availabilityService;
    private final EmailService emailService;
    private final Random random = new Random();

    @Value("${app.admin.notification-email:contact@qualitydiag.fr}")
    private String adminNotificationEmail;

    public BookingService(BookingHoldRepository bookingHoldRepository,
                          BookingRepository bookingRepository,
                          DiagnosticianRepository diagnosticianRepository,
                          QuoteSessionRepository quoteSessionRepository,
                          AvailabilityService availabilityService,
                          EmailService emailService) {
        this.bookingHoldRepository = bookingHoldRepository;
        this.bookingRepository = bookingRepository;
        this.diagnosticianRepository = diagnosticianRepository;
        this.quoteSessionRepository = quoteSessionRepository;
        this.availabilityService = availabilityService;
        this.emailService = emailService;
    }

    /**
     * Creates a 10-minute hold on the first active diagnostician that has the
     * requested slot free. Releases any existing hold for this session first.
     */
    @Transactional
    public BookingHold createHold(UUID sessionId, LocalDate date, LocalTime start, LocalTime end) {
        // Release any existing hold for this session
        bookingHoldRepository.deleteByQuoteSessionId(sessionId);

        // Verify slot is still available
        List<AvailabilityService.DayAvailability> availability =
                availabilityService.getAvailability(date, date);

        boolean slotAvailable = availability.stream()
                .flatMap(day -> day.slots().stream())
                .anyMatch(slot -> slot.start().equals(start.toString())
                        && slot.end().equals(end.toString())
                        && slot.available());

        if (!slotAvailable) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Le créneau n'est plus disponible");
        }

        // Pick the first active diagnostician (single-pool strategy)
        Diagnostician diag = diagnosticianRepository.findAllByIsActiveTrueOrderByFullNameAsc()
                .stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "Aucun diagnostiqueur disponible"));

        QuoteSession session = quoteSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Session introuvable"));

        BookingHold hold = new BookingHold();
        hold.setQuoteSession(session);
        hold.setDiagnostician(diag);
        hold.setSlotDate(date);
        hold.setSlotStart(start);
        hold.setSlotEnd(end);
        hold.setExpiresAt(OffsetDateTime.now().plusMinutes(HOLD_TTL_MINUTES));

        return bookingHoldRepository.save(hold);
    }

    /**
     * Releases a hold explicitly after verifying it belongs to the session.
     */
    @Transactional
    public void releaseHold(UUID holdId, UUID sessionId) {
        BookingHold hold = bookingHoldRepository.findById(holdId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Verrou introuvable"));
        if (!hold.getQuoteSession().getId().equals(sessionId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Ce verrou n'appartient pas à cette session");
        }
        bookingHoldRepository.delete(hold);
    }

    /**
     * Confirms a booking from a valid, non-expired hold.
     * Snapshots session data, generates a unique reference, and marks the
     * session as COMPLETED.
     */
    @Transactional
    public Booking confirmBooking(UUID holdId, UUID sessionId) {
        BookingHold hold = bookingHoldRepository.findById(holdId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Verrou introuvable"));

        if (!hold.getQuoteSession().getId().equals(sessionId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Ce verrou n'appartient pas à cette session");
        }

        if (hold.isExpired()) {
            throw new ResponseStatusException(HttpStatus.GONE,
                    "Le verrou a expiré, veuillez sélectionner un nouveau créneau");
        }

        // Double-check slot still free from confirmed bookings
        List<Booking> existing = bookingRepository
                .findAllByDiagnosticianIdAndSlotDateBetween(
                        hold.getDiagnostician().getId(),
                        hold.getSlotDate(),
                        hold.getSlotDate()
                );
        for (Booking b : existing) {
            if (!"CANCELLED".equals(b.getStatus())
                    && overlaps(hold.getSlotStart(), hold.getSlotEnd(),
                    b.getSlotStart(), b.getSlotEnd())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Le créneau vient d'être réservé par quelqu'un d'autre");
            }
        }

        QuoteSession session = quoteSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Session introuvable"));

        // Build snapshots
        Map<String, Object> snapshotDiagnostics = buildDiagnosticsSnapshot(session);
        Map<String, Object> snapshotCustomer = session.getContactDetails() != null
                ? new HashMap<>(session.getContactDetails())
                : new HashMap<>();
        Map<String, Object> snapshotProperty = session.getPropertyDetails() != null
                ? new HashMap<>(session.getPropertyDetails())
                : new HashMap<>();

        Integer totalEurCents = extractTotalEurCents(session);

        Booking booking = new Booking();
        booking.setReference(generateReference());
        booking.setQuoteSession(session);
        booking.setDiagnostician(hold.getDiagnostician());
        booking.setSlotDate(hold.getSlotDate());
        booking.setSlotStart(hold.getSlotStart());
        booking.setSlotEnd(hold.getSlotEnd());
        booking.setStatus("CONFIRMED");
        booking.setSnapshotDiagnostics(snapshotDiagnostics);
        booking.setSnapshotCustomer(snapshotCustomer);
        booking.setSnapshotProperty(snapshotProperty);
        booking.setTotalEurCents(totalEurCents);
        booking.setConfirmedAt(OffsetDateTime.now());

        bookingRepository.save(booking);

        // Send transactional emails (best-effort — do not fail the booking on email error)
        sendBookingEmails(booking);

        // Mark session as COMPLETED
        session.setStatus(QuoteSessionStatus.CONVERTED);
        session.setCurrentStep("COMPLETED");

        // Delete the hold
        bookingHoldRepository.delete(hold);

        return booking;
    }

    /**
     * Returns a booking by its reference only if it belongs to the given session.
     */
    @Transactional(readOnly = true)
    public Booking getByReferenceAndSession(String reference, UUID sessionId) {
        Booking booking = bookingRepository.findByReference(reference)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Réservation introuvable"));
        if (booking.getQuoteSession() == null
                || !booking.getQuoteSession().getId().equals(sessionId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Cette réservation n'appartient pas à cette session");
        }
        return booking;
    }

    // ── Private helpers ──────────────────────────────────────────────────────

    @SuppressWarnings("unchecked")
    private void sendBookingEmails(Booking booking) {
        try {
            String firstName = (String) booking.getSnapshotCustomer().getOrDefault("firstName", "");
            String email = (String) booking.getSnapshotCustomer().getOrDefault("email", "");
            String customerName = firstName + " "
                    + booking.getSnapshotCustomer().getOrDefault("lastName", "");

            // Extract diagnostic names from the slugs list stored in the snapshot
            List<String> diagNames = new ArrayList<>();
            Object slugsObj = booking.getSnapshotDiagnostics() != null
                    ? booking.getSnapshotDiagnostics().get("slugs") : null;
            if (slugsObj instanceof List<?> slugList) {
                for (Object s : slugList) {
                    if (s instanceof String str && !str.isBlank()) {
                        diagNames.add(str);
                    }
                }
            }

            String totalFormatted = booking.getTotalEurCents() != null
                    ? String.format("%.2f €", booking.getTotalEurCents() / 100.0)
                    : "Sur devis";

            // Confirmation to customer
            if (email != null && !email.isBlank()) {
                String html = EmailTemplates.bookingConfirmation(
                        firstName, booking.getReference(),
                        booking.getSlotDate().toString(),
                        booking.getSlotStart().toString(),
                        booking.getSlotEnd().toString(),
                        diagNames, totalFormatted);
                emailService.send(email,
                        "Confirmation de votre réservation " + booking.getReference(),
                        "BOOKING_CONFIRMATION",
                        Map.of("reference", booking.getReference()),
                        html);
            }

            // Admin notification
            String adminHtml = EmailTemplates.newBookingAdminNotification(
                    booking.getReference(), customerName.trim(),
                    booking.getSlotDate().toString(),
                    booking.getSlotStart().toString(),
                    diagNames);
            emailService.send(adminNotificationEmail,
                    "Nouvelle réservation " + booking.getReference(),
                    "BOOKING_ADMIN_NOTIFICATION",
                    Map.of("reference", booking.getReference()),
                    adminHtml);
        } catch (Exception e) {
            // Emails are best-effort: log but do not roll back the booking transaction
            org.slf4j.LoggerFactory.getLogger(BookingService.class)
                    .error("Failed to send booking emails for {}: {}", booking.getReference(), e.getMessage());
        }
    }

    private String generateReference() {
        int year = Year.now().getValue();
        int digits = 100_000 + random.nextInt(900_000);
        return "QD-" + year + "-" + digits;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> buildDiagnosticsSnapshot(QuoteSession session) {
        Map<String, Object> snap = new HashMap<>();
        if (session.getEstimateSnapshot() != null) {
            snap.putAll(session.getEstimateSnapshot());
        }
        if (session.getSelectedDiagSlugs() != null) {
            snap.put("slugs", session.getSelectedDiagSlugs());
        }
        return snap;
    }

    private Integer extractTotalEurCents(QuoteSession session) {
        if (session.getEstimateSnapshot() == null) return null;
        Object val = session.getEstimateSnapshot().get("totalEurCents");
        if (val instanceof Number n) return n.intValue();
        return null;
    }

    private boolean overlaps(LocalTime aStart, LocalTime aEnd,
                              LocalTime bStart, LocalTime bEnd) {
        return aStart.isBefore(bEnd) && bStart.isBefore(aEnd);
    }
}
