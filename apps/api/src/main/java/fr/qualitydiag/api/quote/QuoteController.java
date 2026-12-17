package fr.qualitydiag.api.quote;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.quote.dto.CreateQuoteRequest;
import fr.qualitydiag.api.quote.dto.QuoteDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/quotes")
@Tag(name = "Quotes")
public class QuoteController {

    private final QuoteService quoteService;

    public QuoteController(QuoteService quoteService) {
        this.quoteService = quoteService;
    }

    @GetMapping
    @Operation(summary = "List quotes")
    public ResponseEntity<ApiResponse<PageResponse<QuoteDto>>> list(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.findAll(pageable)));
    }

    @PostMapping
    @Operation(summary = "Create quote")
    public ResponseEntity<ApiResponse<QuoteDto>> create(@Valid @RequestBody CreateQuoteRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(quoteService.create(req)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get quote by ID")
    public ResponseEntity<ApiResponse<QuoteDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.findById(id)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update quote")
    public ResponseEntity<ApiResponse<QuoteDto>> update(@PathVariable UUID id,
                                                        @Valid @RequestBody CreateQuoteRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete quote")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        quoteService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Quote deleted"));
    }

    @PostMapping("/{id}/send")
    @Operation(summary = "Send quote to customer")
    public ResponseEntity<ApiResponse<QuoteDto>> send(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.send(id)));
    }

    @PostMapping("/{id}/accept")
    @Operation(summary = "Mark quote as accepted")
    public ResponseEntity<ApiResponse<QuoteDto>> accept(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.accept(id)));
    }

    @PostMapping("/{id}/refuse")
    @Operation(summary = "Mark quote as refused")
    public ResponseEntity<ApiResponse<QuoteDto>> refuse(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.refuse(id)));
    }

    @PostMapping("/{id}/convert")
    @Operation(summary = "Convert quote to intervention")
    public ResponseEntity<ApiResponse<QuoteDto>> convert(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(quoteService.convert(id)));
    }
}
