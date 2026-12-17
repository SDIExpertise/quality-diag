package fr.qualitydiag.api.quote.dto;

import fr.qualitydiag.api.quote.QuoteStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record QuoteDto(
        UUID id,
        String number,
        UUID customerId,
        String customerName,
        String customerEmail,
        UUID propertyId,
        QuoteStatus status,
        BigDecimal subtotal,
        BigDecimal discountPercent,
        BigDecimal discountAmount,
        BigDecimal vatAmount,
        BigDecimal total,
        String notes,
        LocalDate validUntil,
        OffsetDateTime sentAt,
        OffsetDateTime acceptedAt,
        int version,
        List<QuoteLineDto> lines,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public record QuoteLineDto(
            UUID id,
            UUID diagnosticTypeId,
            String description,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal vatRate,
            BigDecimal total,
            int sortOrder
    ) {}
}
