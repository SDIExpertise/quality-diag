package fr.qualitydiag.api.content.api.dto;

import fr.qualitydiag.api.content.ContentIntervention;

import java.util.List;
import java.util.Map;
import java.util.UUID;

public record ContentInterventionDetailDto(
        UUID id, String slug, String num, String name,
        String title, String subTitle, String intro,
        List<String> diagnosticSlugs,
        List<Map<String, String>> etapes,
        List<String> documents,
        String bonASavoir,
        String seoTitle, String seoDescription
) {
    public static ContentInterventionDetailDto from(ContentIntervention i) {
        return new ContentInterventionDetailDto(
                i.getId(), i.getSlug(), i.getNum(), i.getName(),
                i.getTitle(), i.getSubTitle(), i.getIntro(),
                i.getDiagnosticSlugs(), i.getEtapes(), i.getDocuments(),
                i.getBonASavoir(), i.getSeoTitle(), i.getSeoDescription());
    }
}
