package fr.qualitydiag.api.booking.api;

import fr.qualitydiag.api.booking.BookingAdminService;
import fr.qualitydiag.api.booking.dto.BookingAdminDto;
import fr.qualitydiag.api.booking.dto.PatchBookingAssignRequest;
import fr.qualitydiag.api.booking.dto.PatchBookingNotesRequest;
import fr.qualitydiag.api.booking.dto.PatchBookingStatusRequest;
import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.PageRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/bookings")
@Tag(name = "Admin — Bookings")
public class BookingAdminController {

    private final BookingAdminService service;

    public BookingAdminController(BookingAdminService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List all bookings (admin)")
    public ResponseEntity<ApiResponse<PageResponse<BookingAdminDto>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        var result = service.listBookings(status, from, to, PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(result)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get booking detail (admin)")
    public ResponseEntity<ApiResponse<BookingAdminDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(service.getById(id)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update booking status (admin)")
    public ResponseEntity<ApiResponse<BookingAdminDto>> updateStatus(
            @PathVariable UUID id,
            @RequestBody PatchBookingStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(service.updateStatus(id, req.status())));
    }

    @PatchMapping("/{id}/assign")
    @Operation(summary = "Assign diagnostician to booking (admin)")
    public ResponseEntity<ApiResponse<BookingAdminDto>> assign(
            @PathVariable UUID id,
            @RequestBody PatchBookingAssignRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(service.assignDiagnostician(id, req.diagnosticianId())));
    }

    @PatchMapping("/{id}/notes")
    @Operation(summary = "Update internal notes on booking (admin)")
    public ResponseEntity<ApiResponse<BookingAdminDto>> updateNotes(
            @PathVariable UUID id,
            @RequestBody PatchBookingNotesRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(service.updateNotes(id, req.notes())));
    }

    @GetMapping("/calendar")
    @Operation(summary = "Get confirmed bookings for calendar view (admin)")
    public ResponseEntity<ApiResponse<List<BookingAdminDto>>> calendar(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResponse.ok(service.getCalendar(from, to)));
    }
}
