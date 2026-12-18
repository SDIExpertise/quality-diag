package fr.qualitydiag.api.content;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ContentDiagnosticRepository extends JpaRepository<ContentDiagnostic, UUID> {

    Optional<ContentDiagnostic> findBySlugAndIsActiveTrue(String slug);

    @Query("SELECT d FROM ContentDiagnostic d WHERE d.isActive = true ORDER BY d.displayOrder ASC, d.name ASC")
    List<ContentDiagnostic> findAllActive();

    @Query("SELECT d.slug FROM ContentDiagnostic d WHERE d.isActive = true ORDER BY d.displayOrder ASC")
    List<String> findAllActiveSlugs();

    long countByIsActiveTrue();
}
