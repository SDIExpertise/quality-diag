package fr.qualitydiag.api.appointment;

import fr.qualitydiag.api.appointment.dto.AppointmentDto;
import fr.qualitydiag.api.appointment.dto.AvailabilityResponse;
import fr.qualitydiag.api.appointment.dto.CreateAppointmentRequest;
import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/appointments")
@Tag(name = "Appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    @Operation(summary = "List appointments")
    public ResponseEntity<ApiResponse<PageResponse<AppointmentDto>>> list(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.findAll(pageable)));
    }

    @PostMapping
    @Operation(summary = "Create appointment")
    public ResponseEntity<ApiResponse<AppointmentDto>> create(@Valid @RequestBody CreateAppointmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(appointmentService.create(req)));
    }

    @PostMapping("/public")
    @Operation(summary = "Public appointment booking")
    public ResponseEntity<ApiResponse<AppointmentDto>> createPublic(@Valid @RequestBody CreateAppointmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(appointmentService.create(req)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get appointment by ID")
    public ResponseEntity<ApiResponse<AppointmentDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.findById(id)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update appointment")
    public ResponseEntity<ApiResponse<AppointmentDto>> update(@PathVariable UUID id,
                                                              @Valid @RequestBody CreateAppointmentRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete appointment")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        appointmentService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Appointment deleted"));
    }

    @GetMapping("/availability")
    @Operation(summary = "Get available time slots")
    public ResponseEntity<ApiResponse<AvailabilityResponse>> availability() {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.getAvailability()));
    }
}
