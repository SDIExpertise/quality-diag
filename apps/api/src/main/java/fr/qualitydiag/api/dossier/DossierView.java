package fr.qualitydiag.api.dossier;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record DossierView(
    DossierInfo dossier,
    PropertyInfo property,
    CustomerInfo customer,
    List<TimelineStep> timeline,
    List<DiagnosticItem> diagnostics,
    AppointmentInfo appointment,
    QuoteInfo quote,
    InvoiceInfo invoice,
    List<DocumentItem> documents
) {

    public record DossierInfo(
        UUID id,
        String number,
        String status,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
    ) {}

    public record PropertyInfo(
        String type,
        String addressLine1,
        String addressLine2,
        String city,
        String postalCode,
        BigDecimal surface,
        Integer rooms,
        Integer constructionYear
    ) {}

    public record CustomerInfo(
        String firstName
    ) {}

    public record TimelineStep(
        int step,
        String label,
        String status,
        OffsetDateTime completedAt
    ) {}

    public record DiagnosticItem(
        UUID id,
        String name,
        String status,
        boolean reportAvailable,
        UUID reportId
    ) {}

    public record AppointmentInfo(
        OffsetDateTime scheduledAt,
        Integer durationMinutes,
        String addressLine1,
        String city,
        String diagnosticianFirstName
    ) {}

    public record QuoteInfo(
        UUID id,
        String number,
        BigDecimal total,
        String status,
        OffsetDateTime sentAt,
        boolean downloadable
    ) {}

    public record InvoiceInfo(
        UUID id,
        String number,
        BigDecimal total,
        String status,
        OffsetDateTime paidAt,
        boolean downloadable
    ) {}

    public record DocumentItem(
        UUID id,
        String type,
        String title,
        OffsetDateTime createdAt,
        boolean downloadable,
        Long fileSizeBytes
    ) {}
}
