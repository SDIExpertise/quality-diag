package fr.qualitydiag.api.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CreateDiagnosticianRequest(
        @NotBlank @Size(max = 100) String fullName,
        @Size(max = 100) String email,
        @Size(max = 20) String phone,
        List<String> certifications
) {}
