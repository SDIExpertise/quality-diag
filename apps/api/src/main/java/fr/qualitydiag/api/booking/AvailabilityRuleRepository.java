package fr.qualitydiag.api.booking;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AvailabilityRuleRepository extends JpaRepository<AvailabilityRule, UUID> {

    List<AvailabilityRule> findAllByDiagnosticianIdAndIsActiveTrue(UUID diagnosticianId);

    List<AvailabilityRule> findAllByDiagnosticianId(UUID diagnosticianId);
}
