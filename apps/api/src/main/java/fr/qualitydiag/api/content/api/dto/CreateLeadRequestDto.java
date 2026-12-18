package fr.qualitydiag.api.content.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateLeadRequestDto(
        @NotBlank @Size(max = 200) String contactName,
        @Size(max = 200) String companyName,
        @NotBlank @Email @Size(max = 255) String email,
        @Size(max = 30) String phone,
        @Size(max = 2000) String message,
        @Size(max = 80) String source
) {
}
