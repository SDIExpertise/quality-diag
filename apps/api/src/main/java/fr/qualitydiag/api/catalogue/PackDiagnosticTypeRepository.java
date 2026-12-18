package fr.qualitydiag.api.catalogue;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

public interface PackDiagnosticTypeRepository extends JpaRepository<PackDiagnosticType, PackDiagnosticTypeId> {
    List<PackDiagnosticType> findByIdPackIdOrderBySortOrderAsc(UUID packId);

    @Transactional
    @Modifying
    void deleteByIdPackId(UUID packId);
}
