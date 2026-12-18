package fr.qualitydiag.api.geography.api.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CoverageCheckRequest(@NotNull UUID communeId) {
}
