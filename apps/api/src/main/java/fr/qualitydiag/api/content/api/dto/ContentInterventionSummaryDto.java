package fr.qualitydiag.api.content.api.dto;

import fr.qualitydiag.api.content.ContentIntervention;

import java.util.UUID;

public record ContentInterventionSummaryDto(
        UUID id, String slug, String num, String name,
        String title, String subTitle, String intro, int displayOrder
) {
    public static ContentInterventionSummaryDto from(ContentIntervention i) {
        return new ContentInterventionSummaryDto(
                i.getId(), i.getSlug(), i.getNum(), i.getName(),
                i.getTitle(), i.getSubTitle(), i.getIntro(), i.getDisplayOrder());
    }
}
