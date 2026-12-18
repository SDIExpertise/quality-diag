package fr.qualitydiag.api.booking.api;

import fr.qualitydiag.api.booking.AvailabilityService;
import fr.qualitydiag.api.booking.Booking;
import fr.qualitydiag.api.booking.BookingHold;
import fr.qualitydiag.api.booking.BookingService;
import fr.qualitydiag.api.quotesession.QuoteSessionService;
import fr.qualitydiag.api.quotesession.QuoteSessionTokenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Booking", description = "Moteur de réservation de créneaux de diagnostic")
public class BookingController {

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final AvailabilityService availabilityService;
    private final BookingService bookingService;
    private final QuoteSessionService quoteSessionService;

    public BookingController(AvailabilityService availabilityService,
                             BookingService bookingService,
                             QuoteSessionService quoteSessionService) {
        this.availabilityService = availabilityService;
        this.bookingService = bookingService;
        this.quoteSessionService = quoteSessionService;
    }

    // ── DTOs ─────────────────────────────────────────────────────────────────

    public record HoldRequest(
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate slotDate,
            String slotStart,
            String slotEnd
    ) {}

    public record HoldResponse(
            UUID holdId,
            String expiresAt,
            SlotInfo slot
    ) {}

    public record SlotInfo(String date, String start, String end) {}

    public record ConfirmRequest(UUID holdId) {}

    public record ConfirmResponse(
            UUID bookingId,
            String reference,
            String confirmedAt,
            SlotInfo slot,
            Object diagnostics,
            Integer totalEurCents
    ) {}

    public record BookingResponse(
            UUID bookingId,
            String reference,
            String status,
            String confirmedAt,
            SlotInfo slot,
            Object diagnostics,
            Object customer,
            Object property,
            Integer totalEurCents
    ) {}

    // ── Endpoints ─────────────────────────────────────────────────────────────

    @GetMapping("/availability")
    @Operation(summary = "Retourne les créneaux disponibles pour une plage de dates")
    public ResponseEntity<List<AvailabilityService.DayAvailability>> getAvailability(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        if (from == null || to == null || from.isAfter(to)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Paramètres from/to invalides");
        }
        return ResponseEntity.ok(availabilityService.getAvailability(from, to));
    }

    @PostMapping("/bookings/hold")
    @Operation(summary = "Pose un verrou de 10 minutes sur un créneau")
    public ResponseEntity<HoldResponse> createHold(
            @RequestBody HoldRequest req,
            HttpServletRequest request
    ) {
        String rawToken = requireToken(request);
        UUID sessionId = quoteSessionService.getByToken(rawToken).getId();

        LocalTime start = LocalTime.parse(req.slotStart(), TIME_FMT);
        LocalTime end = LocalTime.parse(req.slotEnd(), TIME_FMT);

        BookingHold hold = bookingService.createHold(sessionId, req.slotDate(), start, end);

        HoldResponse body = new HoldResponse(
                hold.getId(),
                hold.getExpiresAt().toString(),
                new SlotInfo(
                        hold.getSlotDate().toString(),
                        hold.getSlotStart().format(TIME_FMT),
                        hold.getSlotEnd().format(TIME_FMT)
                )
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @DeleteMapping("/bookings/hold/{holdId}")
    @Operation(summary = "Libère un verrou de créneau")
    public ResponseEntity<Void> releaseHold(
            @PathVariable UUID holdId,
            HttpServletRequest request
    ) {
        String rawToken = requireToken(request);
        UUID sessionId = quoteSessionService.getByToken(rawToken).getId();
        bookingService.releaseHold(holdId, sessionId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/bookings/confirm")
    @Operation(summary = "Confirme la réservation à partir d'un verrou valide")
    public ResponseEntity<ConfirmResponse> confirmBooking(
            @RequestBody ConfirmRequest req,
            HttpServletRequest request
    ) {
        String rawToken = requireToken(request);
        UUID sessionId = quoteSessionService.getByToken(rawToken).getId();

        Booking booking = bookingService.confirmBooking(req.holdId(), sessionId);

        ConfirmResponse body = new ConfirmResponse(
                booking.getId(),
                booking.getReference(),
                booking.getConfirmedAt() != null ? booking.getConfirmedAt().toString() : null,
                new SlotInfo(
                        booking.getSlotDate().toString(),
                        booking.getSlotStart().format(TIME_FMT),
                        booking.getSlotEnd().format(TIME_FMT)
                ),
                booking.getSnapshotDiagnostics(),
                booking.getTotalEurCents()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @GetMapping("/bookings/{reference}")
    @Operation(summary = "Récupère les détails d'une réservation par sa référence")
    public ResponseEntity<BookingResponse> getBooking(
            @PathVariable String reference,
            HttpServletRequest request
    ) {
        String rawToken = requireToken(request);
        UUID sessionId = quoteSessionService.getByToken(rawToken).getId();

        Booking booking = bookingService.getByReferenceAndSession(reference, sessionId);

        BookingResponse body = new BookingResponse(
                booking.getId(),
                booking.getReference(),
                booking.getStatus(),
                booking.getConfirmedAt() != null ? booking.getConfirmedAt().toString() : null,
                new SlotInfo(
                        booking.getSlotDate().toString(),
                        booking.getSlotStart().format(TIME_FMT),
                        booking.getSlotEnd().format(TIME_FMT)
                ),
                booking.getSnapshotDiagnostics(),
                booking.getSnapshotCustomer(),
                booking.getSnapshotProperty(),
                booking.getTotalEurCents()
        );
        return ResponseEntity.ok(body);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String requireToken(HttpServletRequest request) {
        String rawToken = readTokenCookie(request);
        if (rawToken == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Session absente");
        }
        return rawToken;
    }

    private String readTokenCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        for (Cookie c : cookies) {
            if (QuoteSessionTokenService.COOKIE_NAME.equals(c.getName())) {
                return c.getValue();
            }
        }
        return null;
    }
}
