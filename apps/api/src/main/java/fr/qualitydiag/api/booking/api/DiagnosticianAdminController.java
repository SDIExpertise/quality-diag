package fr.qualitydiag.api.booking.api;

import fr.qualitydiag.api.booking.AvailabilityRule;
import fr.qualitydiag.api.booking.AvailabilityRuleRepository;
import fr.qualitydiag.api.booking.BlockedSlot;
import fr.qualitydiag.api.booking.BlockedSlotRepository;
import fr.qualitydiag.api.booking.Diagnostician;
import fr.qualitydiag.api.booking.DiagnosticianRepository;
import fr.qualitydiag.api.booking.dto.AvailabilityRuleDto;
import fr.qualitydiag.api.booking.dto.BlockedSlotDto;
import fr.qualitydiag.api.booking.dto.CreateAvailabilityRuleRequest;
import fr.qualitydiag.api.booking.dto.CreateBlockedSlotRequest;
import fr.qualitydiag.api.booking.dto.CreateDiagnosticianRequest;
import fr.qualitydiag.api.booking.dto.DiagnosticianDto;
import fr.qualitydiag.api.booking.dto.DiagnosticianWithRulesDto;
import fr.qualitydiag.api.booking.dto.UpdateDiagnosticianRequest;
import fr.qualitydiag.api.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/diagnosticians")
@Tag(name = "Admin — Diagnosticians")
public class DiagnosticianAdminController {

    private final DiagnosticianRepository diagnosticianRepository;
    private final AvailabilityRuleRepository availabilityRuleRepository;
    private final BlockedSlotRepository blockedSlotRepository;

    public DiagnosticianAdminController(DiagnosticianRepository diagnosticianRepository,
                                        AvailabilityRuleRepository availabilityRuleRepository,
                                        BlockedSlotRepository blockedSlotRepository) {
        this.diagnosticianRepository = diagnosticianRepository;
        this.availabilityRuleRepository = availabilityRuleRepository;
        this.blockedSlotRepository = blockedSlotRepository;
    }

    // ── Diagnosticians ────────────────────────────────────────────────────────

    @GetMapping
    @Operation(summary = "List all diagnosticians (admin)")
    public ResponseEntity<ApiResponse<List<DiagnosticianDto>>> list() {
        List<DiagnosticianDto> dtos = diagnosticianRepository.findAll()
                .stream()
                .map(DiagnosticianDto::from)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(dtos));
    }

    @PostMapping
    @Operation(summary = "Create a diagnostician (admin)")
    public ResponseEntity<ApiResponse<DiagnosticianDto>> create(
            @Valid @RequestBody CreateDiagnosticianRequest req
    ) {
        Diagnostician d = new Diagnostician();
        d.setFullName(req.fullName());
        d.setEmail(req.email());
        d.setPhone(req.phone());
        d.setCertifications(req.certifications() != null ? req.certifications() : List.of());
        d = diagnosticianRepository.save(d);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(DiagnosticianDto.from(d)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get diagnostician with availability rules (admin)")
    public ResponseEntity<ApiResponse<DiagnosticianWithRulesDto>> getById(@PathVariable UUID id) {
        Diagnostician d = findDiagnostician(id);
        List<AvailabilityRuleDto> rules = availabilityRuleRepository.findAllByDiagnosticianId(id)
                .stream()
                .map(AvailabilityRuleDto::from)
                .toList();
        DiagnosticianWithRulesDto dto = new DiagnosticianWithRulesDto(
                d.getId(), d.getFullName(), d.getEmail(), d.getPhone(),
                d.getCertifications(), d.isActive(), rules
        );
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update diagnostician (admin)")
    public ResponseEntity<ApiResponse<DiagnosticianDto>> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateDiagnosticianRequest req
    ) {
        Diagnostician d = findDiagnostician(id);
        if (req.fullName() != null) d.setFullName(req.fullName());
        if (req.email() != null) d.setEmail(req.email());
        if (req.phone() != null) d.setPhone(req.phone());
        if (req.certifications() != null) d.setCertifications(req.certifications());
        if (req.isActive() != null) d.setActive(req.isActive());
        d = diagnosticianRepository.save(d);
        return ResponseEntity.ok(ApiResponse.ok(DiagnosticianDto.from(d)));
    }

    // ── Availability rules ────────────────────────────────────────────────────

    @GetMapping("/{id}/availability-rules")
    @Operation(summary = "List availability rules for a diagnostician (admin)")
    public ResponseEntity<ApiResponse<List<AvailabilityRuleDto>>> listRules(@PathVariable UUID id) {
        findDiagnostician(id);
        List<AvailabilityRuleDto> rules = availabilityRuleRepository.findAllByDiagnosticianId(id)
                .stream()
                .map(AvailabilityRuleDto::from)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(rules));
    }

    @PostMapping("/{id}/availability-rules")
    @Operation(summary = "Add an availability rule (admin)")
    public ResponseEntity<ApiResponse<AvailabilityRuleDto>> addRule(
            @PathVariable UUID id,
            @Valid @RequestBody CreateAvailabilityRuleRequest req
    ) {
        Diagnostician d = findDiagnostician(id);
        AvailabilityRule rule = new AvailabilityRule();
        rule.setDiagnostician(d);
        rule.setDayOfWeek(req.dayOfWeek());
        rule.setStartTime(LocalTime.parse(req.startTime()));
        rule.setEndTime(LocalTime.parse(req.endTime()));
        rule.setSlotDurationMinutes(req.slotDurationMinutes());
        rule = availabilityRuleRepository.save(rule);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(AvailabilityRuleDto.from(rule)));
    }

    @DeleteMapping("/{id}/availability-rules/{ruleId}")
    @Operation(summary = "Delete an availability rule (admin)")
    public ResponseEntity<ApiResponse<Void>> deleteRule(
            @PathVariable UUID id,
            @PathVariable UUID ruleId
    ) {
        findDiagnostician(id);
        AvailabilityRule rule = availabilityRuleRepository.findById(ruleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Règle introuvable"));
        if (!rule.getDiagnostician().getId().equals(id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette règle n'appartient pas à ce diagnostiqueur");
        }
        availabilityRuleRepository.delete(rule);
        return ResponseEntity.ok(ApiResponse.ok(null, "Règle supprimée"));
    }

    // ── Blocked slots ─────────────────────────────────────────────────────────

    @GetMapping("/{id}/blocked-slots")
    @Operation(summary = "List blocked slots for a diagnostician (admin)")
    public ResponseEntity<ApiResponse<List<BlockedSlotDto>>> listBlockedSlots(@PathVariable UUID id) {
        findDiagnostician(id);
        List<BlockedSlotDto> slots = blockedSlotRepository.findAllByDiagnosticianId(id)
                .stream()
                .map(BlockedSlotDto::from)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(slots));
    }

    @PostMapping("/{id}/blocked-slots")
    @Operation(summary = "Add a blocked slot (admin)")
    public ResponseEntity<ApiResponse<BlockedSlotDto>> addBlockedSlot(
            @PathVariable UUID id,
            @Valid @RequestBody CreateBlockedSlotRequest req
    ) {
        Diagnostician d = findDiagnostician(id);
        BlockedSlot slot = new BlockedSlot();
        slot.setDiagnostician(d);
        slot.setBlockedDate(LocalDate.parse(req.date()));
        if (req.startTime() != null && !req.startTime().isBlank()) {
            slot.setStartTime(LocalTime.parse(req.startTime()));
        }
        if (req.endTime() != null && !req.endTime().isBlank()) {
            slot.setEndTime(LocalTime.parse(req.endTime()));
        }
        slot.setReason(req.reason());
        slot = blockedSlotRepository.save(slot);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(BlockedSlotDto.from(slot)));
    }

    @DeleteMapping("/{id}/blocked-slots/{slotId}")
    @Operation(summary = "Remove a blocked slot (admin)")
    public ResponseEntity<ApiResponse<Void>> deleteBlockedSlot(
            @PathVariable UUID id,
            @PathVariable UUID slotId
    ) {
        findDiagnostician(id);
        BlockedSlot slot = blockedSlotRepository.findById(slotId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Créneau bloqué introuvable"));
        if (!slot.getDiagnostician().getId().equals(id)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce créneau n'appartient pas à ce diagnostiqueur");
        }
        blockedSlotRepository.delete(slot);
        return ResponseEntity.ok(ApiResponse.ok(null, "Créneau bloqué supprimé"));
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private Diagnostician findDiagnostician(UUID id) {
        return diagnosticianRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Diagnostiqueur introuvable"));
    }
}
