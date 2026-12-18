package fr.qualitydiag.api.content.api.dto;

import fr.qualitydiag.api.content.ContentDiagnostic;

import java.util.UUID;

public record ContentDiagnosticSummaryDto(
        UUID id, String slug, String name, String category,
        String shortDescription, String duration, String validity,
        String illustrationPath, String illustrationAlt, int displayOrder
) {
    public static ContentDiagnosticSummaryDto from(ContentDiagnostic d) {
        return new ContentDiagnosticSummaryDto(
                d.getId(), d.getSlug(), d.getName(), d.getCategory(),
                d.getShortDescription(), d.getDuration(), d.getValidity(),
                d.getIllustrationPath(), d.getIllustrationAlt(), d.getDisplayOrder());
    }
}
