package fr.qualitydiag.api.booking.dto;

import java.util.List;
import java.util.UUID;

public record DiagnosticianWithRulesDto(
        UUID id,
        String fullName,
        String email,
        String phone,
        List<String> certifications,
        boolean isActive,
        List<AvailabilityRuleDto> availabilityRules
) {}
