package fr.qualitydiag.api.invoice;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.invoice.dto.CreateInvoiceRequest;
import fr.qualitydiag.api.invoice.dto.InvoiceDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/invoices")
@Tag(name = "Invoices")
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @GetMapping
    @Operation(summary = "List invoices")
    public ResponseEntity<ApiResponse<PageResponse<InvoiceDto>>> list(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.findAll(pageable)));
    }

    @PostMapping
    @Operation(summary = "Create invoice")
    public ResponseEntity<ApiResponse<InvoiceDto>> create(@Valid @RequestBody CreateInvoiceRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(invoiceService.create(req)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get invoice by ID")
    public ResponseEntity<ApiResponse<InvoiceDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.findById(id)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update invoice")
    public ResponseEntity<ApiResponse<InvoiceDto>> update(@PathVariable UUID id,
                                                          @Valid @RequestBody CreateInvoiceRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.update(id, req)));
    }

    @PostMapping("/{id}/send")
    @Operation(summary = "Send invoice to customer")
    public ResponseEntity<ApiResponse<InvoiceDto>> send(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.send(id)));
    }

    @PostMapping("/{id}/payment")
    @Operation(summary = "Register a payment")
    public ResponseEntity<ApiResponse<InvoiceDto>> addPayment(@PathVariable UUID id,
                                                               @RequestBody InvoiceService.AddPaymentRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.addPayment(id, req)));
    }
}
