package fr.qualitydiag.api.quote.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record CreateQuoteRequest(
        @NotNull UUID customerId,
        UUID propertyId,
        BigDecimal discountPercent,
        String notes,
        String internalNotes,
        LocalDate validUntil,
        List<LineRequest> lines
) {
    public record LineRequest(
            UUID diagnosticTypeId,
            String description,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal vatRate,
            int sortOrder
    ) {}
}
