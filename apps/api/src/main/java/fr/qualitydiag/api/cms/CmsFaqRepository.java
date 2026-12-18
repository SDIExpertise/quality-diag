package fr.qualitydiag.api.cms;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CmsFaqRepository extends JpaRepository<Faq, UUID> {
    List<Faq> findByDeletedAtIsNullOrderBySortOrderAscCreatedAtDesc();
    List<Faq> findByIsPublishedTrueAndDeletedAtIsNullOrderBySortOrderAsc();
}
