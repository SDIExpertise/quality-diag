package fr.qualitydiag.api.report.dto;

import fr.qualitydiag.api.report.ReportStatus;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ReportDto(
        UUID id,
        UUID interventionId,
        UUID customerId,
        UUID propertyId,
        UUID diagnosticTypeId,
        ReportStatus status,
        String title,
        String filePath,
        Long fileSizeBytes,
        String mimeType,
        LocalDate validUntil,
        OffsetDateTime availableAt,
        OffsetDateTime transmittedAt,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {}
