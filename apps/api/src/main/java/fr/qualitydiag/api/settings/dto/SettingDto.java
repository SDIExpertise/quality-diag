package fr.qualitydiag.api.settings.dto;

import java.util.UUID;

public record SettingDto(
        UUID id,
        String key,
        String value,
        String description,
        boolean isPublic
) {}
