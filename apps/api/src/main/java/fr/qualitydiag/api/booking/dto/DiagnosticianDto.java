package fr.qualitydiag.api.booking.dto;

import fr.qualitydiag.api.booking.Diagnostician;

import java.util.List;
import java.util.UUID;

public record DiagnosticianDto(
        UUID id,
        String fullName,
        String email,
        String phone,
        List<String> certifications,
        boolean isActive
) {
    public static DiagnosticianDto from(Diagnostician d) {
        return new DiagnosticianDto(
                d.getId(),
                d.getFullName(),
                d.getEmail(),
                d.getPhone(),
                d.getCertifications(),
                d.isActive()
        );
    }
}
