package fr.qualitydiag.api.quotesession.api;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.quotesession.QuoteSession;
import fr.qualitydiag.api.quotesession.QuoteSessionRepository;
import fr.qualitydiag.api.quotesession.QuoteSessionStatus;
import fr.qualitydiag.api.quotesession.dto.QuoteSessionAdminDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/quote-sessions")
@Tag(name = "Admin — Quote Sessions")
public class QuoteSessionAdminController {

    private final QuoteSessionRepository repository;

    public QuoteSessionAdminController(QuoteSessionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    @Operation(summary = "List all quote sessions (admin)")
    public ResponseEntity<ApiResponse<PageResponse<QuoteSessionAdminDto>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status
    ) {
        var pageable = PageRequest.of(page, size);
        Page<QuoteSession> results;
        if (status != null && !status.isBlank()) {
            QuoteSessionStatus enumStatus;
            try {
                enumStatus = QuoteSessionStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Statut invalide: " + status);
            }
            results = repository.findByStatusOrderByCreatedAtDesc(enumStatus, pageable);
        } else {
            results = repository.findAllByOrderByCreatedAtDesc(pageable);
        }
        Page<QuoteSessionAdminDto> dtoPage = results.map(QuoteSessionAdminDto::from);
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(dtoPage)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get quote session detail (admin)")
    public ResponseEntity<ApiResponse<QuoteSessionAdminDto>> getById(@PathVariable UUID id) {
        QuoteSession qs = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session de devis introuvable"));
        return ResponseEntity.ok(ApiResponse.ok(QuoteSessionAdminDto.from(qs)));
    }
}
