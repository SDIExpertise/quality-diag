package fr.qualitydiag.api.booking;

import fr.qualitydiag.api.booking.dto.BookingAdminDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class BookingAdminService {

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private static final Set<String> VALID_TRANSITIONS = Set.of(
            "CONFIRMED->TO_RESCHEDULE",
            "CONFIRMED->CANCELLED",
            "TO_RESCHEDULE->CONFIRMED"
    );

    private final BookingRepository bookingRepository;
    private final DiagnosticianRepository diagnosticianRepository;

    public BookingAdminService(BookingRepository bookingRepository,
                               DiagnosticianRepository diagnosticianRepository) {
        this.bookingRepository = bookingRepository;
        this.diagnosticianRepository = diagnosticianRepository;
    }

    @Transactional(readOnly = true)
    public Page<BookingAdminDto> listBookings(String status, LocalDate from, LocalDate to, Pageable pageable) {
        Page<Booking> page;
        if (from != null && to != null) {
            page = bookingRepository.findBySlotDateBetween(from, to, pageable);
        } else if (status != null && !status.isBlank()) {
            page = bookingRepository.findByStatus(status, pageable);
        } else {
            page = bookingRepository.findAllByOrderBySlotDateDesc(pageable);
        }
        return page.map(this::toDto);
    }

    @Transactional(readOnly = true)
    public BookingAdminDto getById(UUID id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Réservation introuvable"));
        return toDto(booking);
    }

    @Transactional
    public BookingAdminDto updateStatus(UUID id, String newStatus) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Réservation introuvable"));
        String transition = booking.getStatus() + "->" + newStatus;
        if (!VALID_TRANSITIONS.contains(transition)) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,
                    "Transition de statut invalide: " + transition);
        }
        booking.setStatus(newStatus);
        return toDto(bookingRepository.save(booking));
    }

    @Transactional
    public BookingAdminDto assignDiagnostician(UUID id, UUID diagnosticianId) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Réservation introuvable"));
        // Verify diagnostician exists
        diagnosticianRepository.findById(diagnosticianId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Diagnostiqueur introuvable"));
        booking.setAssignedDiagnosticianId(diagnosticianId);
        return toDto(bookingRepository.save(booking));
    }

    @Transactional
    public BookingAdminDto updateNotes(UUID id, String notes) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Réservation introuvable"));
        booking.setInternalNotes(notes);
        return toDto(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingAdminDto> getCalendar(LocalDate from, LocalDate to) {
        return bookingRepository.findBySlotDateBetweenAndStatus(from, to, "CONFIRMED")
                .stream()
                .map(this::toDto)
                .toList();
    }

    // ── Mapping helpers ───────────────────────────────────────────────────────

    @SuppressWarnings("unchecked")
    private BookingAdminDto toDto(Booking b) {
        // Extract customer info from snapshotCustomer
        Map<String, Object> cust = b.getSnapshotCustomer();
        String customerName = "";
        String customerEmail = "";
        String customerPhone = "";
        if (cust != null) {
            String firstName = (String) cust.getOrDefault("firstName", "");
            String lastName = (String) cust.getOrDefault("lastName", "");
            customerName = (firstName + " " + lastName).trim();
            customerEmail = (String) cust.getOrDefault("email", "");
            customerPhone = (String) cust.getOrDefault("phone", "");
        }

        // Extract diagnostic names from snapshotDiagnostics
        List<String> diagnosticNames = new ArrayList<>();
        Map<String, Object> diags = b.getSnapshotDiagnostics();
        if (diags != null) {
            Object slugsObj = diags.get("slugs");
            if (slugsObj instanceof List<?> slugList) {
                for (Object slug : slugList) {
                    if (slug instanceof String s) diagnosticNames.add(s);
                }
            }
        }

        // Resolve assigned diagnostician name
        String assignedName = null;
        if (b.getAssignedDiagnosticianId() != null) {
            assignedName = diagnosticianRepository.findById(b.getAssignedDiagnosticianId())
                    .map(Diagnostician::getFullName)
                    .orElse(null);
        }

        return new BookingAdminDto(
                b.getId(),
                b.getReference(),
                b.getStatus(),
                b.getSlotDate() != null ? b.getSlotDate().toString() : null,
                b.getSlotStart() != null ? b.getSlotStart().format(TIME_FMT) : null,
                b.getSlotEnd() != null ? b.getSlotEnd().format(TIME_FMT) : null,
                customerName,
                customerEmail,
                customerPhone,
                diagnosticNames,
                b.getTotalEurCents(),
                b.getConfirmedAt(),
                b.getInternalNotes(),
                b.getAssignedDiagnosticianId(),
                assignedName
        );
    }
}
