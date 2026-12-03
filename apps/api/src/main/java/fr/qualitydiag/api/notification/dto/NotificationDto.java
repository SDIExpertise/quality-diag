package fr.qualitydiag.api.notification.dto;

import fr.qualitydiag.api.notification.NotificationType;

import java.time.OffsetDateTime;
import java.util.UUID;

public record NotificationDto(
        UUID id,
        UUID userId,
        NotificationType type,
        String title,
        String body,
        String entityType,
        UUID entityId,
        boolean isRead,
        OffsetDateTime readAt,
        OffsetDateTime createdAt
) {}
