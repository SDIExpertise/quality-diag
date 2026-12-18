package fr.qualitydiag.api.cms;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CmsPageRepository extends JpaRepository<CmsPage, UUID> {
    Optional<CmsPage> findBySlugAndStatus(String slug, PageStatus status);
    Optional<CmsPage> findBySlug(String slug);
    List<CmsPage> findByDeletedAtIsNullOrderByCreatedAtDesc();
}
