package fr.qualitydiag.api.geography;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface CoverageZoneRepository extends JpaRepository<CoverageZone, UUID> {

    @Query("SELECT czc.isCovered FROM CoverageZoneCommune czc " +
           "WHERE czc.commune.id = :communeId AND czc.coverageZone.isActive = true " +
           "ORDER BY czc.coverageZone.priority DESC")
    List<Boolean> findOverridesForCommune(@Param("communeId") UUID communeId);
}
