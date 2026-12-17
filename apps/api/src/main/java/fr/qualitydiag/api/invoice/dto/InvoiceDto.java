package fr.qualitydiag.api.invoice.dto;

import fr.qualitydiag.api.invoice.InvoiceStatus;
import fr.qualitydiag.api.invoice.PaymentMethod;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record InvoiceDto(
        UUID id,
        String number,
        UUID customerId,
        String customerName,
        String customerEmail,
        UUID interventionId,
        UUID quoteId,
        InvoiceStatus status,
        BigDecimal subtotal,
        BigDecimal vatAmount,
        BigDecimal total,
        BigDecimal paidAmount,
        LocalDate dueDate,
        OffsetDateTime sentAt,
        OffsetDateTime paidAt,
        String notes,
        List<LineDto> lines,
        List<PaymentDto> payments,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public record LineDto(UUID id, String description, int quantity, BigDecimal unitPrice, BigDecimal vatRate, BigDecimal total) {}
    public record PaymentDto(UUID id, BigDecimal amount, PaymentMethod method, String reference, OffsetDateTime paidAt) {}
}
