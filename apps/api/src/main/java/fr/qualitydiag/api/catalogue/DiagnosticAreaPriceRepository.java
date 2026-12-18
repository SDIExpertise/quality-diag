package fr.qualitydiag.api.catalogue;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DiagnosticAreaPriceRepository extends JpaRepository<DiagnosticAreaPrice, UUID> {
    List<DiagnosticAreaPrice> findByDiagnosticTypeId(UUID diagId);
    List<DiagnosticAreaPrice> findByAreaId(UUID areaId);
}
