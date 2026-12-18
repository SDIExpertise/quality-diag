package fr.qualitydiag.api.content.api.dto;

import fr.qualitydiag.api.content.Review;

import java.util.UUID;

public record ReviewDto(UUID id, String authorName, String city, short rating,
                        String comment, String source, String reviewDate) {
    public static ReviewDto from(Review r) {
        return new ReviewDto(r.getId(), r.getAuthorName(), r.getCity(), r.getRating(),
                r.getComment(), r.getSource(),
                r.getReviewDate() != null ? r.getReviewDate().toString() : null);
    }
}
