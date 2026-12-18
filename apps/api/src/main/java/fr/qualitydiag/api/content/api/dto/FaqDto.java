package fr.qualitydiag.api.content.api.dto;

import fr.qualitydiag.api.content.Faq;

import java.util.UUID;

public record FaqDto(UUID id, String context, String question, String answer, int displayOrder) {
    public static FaqDto from(Faq f) {
        return new FaqDto(f.getId(), f.getContext(), f.getQuestion(), f.getAnswer(), f.getDisplayOrder());
    }
}
