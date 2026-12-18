package fr.qualitydiag.api.content.api.dto;

import fr.qualitydiag.api.content.ContentDiagnostic;

import java.util.List;
import java.util.UUID;

public record ContentDiagnosticDetailDto(
        UUID id, String slug, String name, String category,
        String shortDescription, String fullDescription,
        List<String> useCases, String duration, String validity,
        List<String> requiredDocuments,
        String illustrationPath, String illustrationAlt,
        List<FaqItemDto> faqs,
        String seoTitle, String seoDescription
) {
    public static ContentDiagnosticDetailDto from(ContentDiagnostic d) {
        return new ContentDiagnosticDetailDto(
                d.getId(), d.getSlug(), d.getName(), d.getCategory(),
                d.getShortDescription(), d.getFullDescription(),
                d.getUseCases(), d.getDuration(), d.getValidity(),
                d.getRequiredDocuments(),
                d.getIllustrationPath(), d.getIllustrationAlt(),
                d.getFaqs().stream()
                        .map(f -> new FaqItemDto(f.getQuestion(), f.getAnswer()))
                        .toList(),
                d.getSeoTitle(), d.getSeoDescription());
    }
}
