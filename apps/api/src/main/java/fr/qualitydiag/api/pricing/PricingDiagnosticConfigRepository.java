package fr.qualitydiag.api.pricing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PricingDiagnosticConfigRepository extends JpaRepository<PricingDiagnosticConfig, UUID> {

    Optional<PricingDiagnosticConfig> findByDiagnosticSlugAndIsActiveTrue(String diagnosticSlug);

    long countByIsActiveTrue();
}
