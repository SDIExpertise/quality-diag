package fr.qualitydiag.api.diagnostic;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DiagnosticTypeRepository extends JpaRepository<DiagnosticType, UUID> {
    List<DiagnosticType> findByIsActiveTrueOrderBySortOrder();
}
