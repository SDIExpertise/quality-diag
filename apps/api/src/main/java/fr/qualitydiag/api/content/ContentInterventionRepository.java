package fr.qualitydiag.api.content;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ContentInterventionRepository extends JpaRepository<ContentIntervention, UUID> {

    Optional<ContentIntervention> findBySlugAndIsActiveTrue(String slug);

    @Query("SELECT i FROM ContentIntervention i WHERE i.isActive = true ORDER BY i.displayOrder ASC")
    List<ContentIntervention> findAllActive();

    @Query("SELECT i.slug FROM ContentIntervention i WHERE i.isActive = true ORDER BY i.displayOrder ASC")
    List<String> findAllActiveSlugs();

    long countByIsActiveTrue();
}
