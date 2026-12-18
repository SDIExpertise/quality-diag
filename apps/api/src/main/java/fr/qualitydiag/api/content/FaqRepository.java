package fr.qualitydiag.api.content;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface FaqRepository extends JpaRepository<Faq, UUID> {

    @Query("SELECT f FROM ContentFaq f WHERE f.context = :context AND f.isActive = true ORDER BY f.displayOrder ASC")
    List<Faq> findByContextActive(@Param("context") String context);

    long countByIsActiveTrue();
}
