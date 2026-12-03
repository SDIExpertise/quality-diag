package fr.qualitydiag.api.invoice.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record CreateInvoiceRequest(
        @NotNull UUID customerId,
        UUID interventionId,
        UUID quoteId,
        LocalDate dueDate,
        String notes,
        List<LineRequest> lines
) {
    public record LineRequest(String description, int quantity, BigDecimal unitPrice, BigDecimal vatRate) {}
}
