package fr.qualitydiag.api.cms;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ArticleRepository extends JpaRepository<Article, UUID> {
    Optional<Article> findBySlugAndStatus(String slug, PageStatus status);
    Optional<Article> findBySlug(String slug);
    List<Article> findByStatusOrderByPublishedAtDesc(PageStatus status);
    List<Article> findByDeletedAtIsNullOrderByCreatedAtDesc();
}
