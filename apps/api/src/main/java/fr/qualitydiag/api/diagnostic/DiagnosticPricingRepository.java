package fr.qualitydiag.api.diagnostic;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DiagnosticPricingRepository extends JpaRepository<DiagnosticPricing, UUID> {
    List<DiagnosticPricing> findByDiagnosticTypeIdAndIsActiveTrue(UUID diagnosticTypeId);
}
