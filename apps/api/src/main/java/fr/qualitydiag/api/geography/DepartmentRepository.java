package fr.qualitydiag.api.geography;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DepartmentRepository extends JpaRepository<Department, UUID> {
    Optional<Department> findByCode(String code);
    List<Department> findByRegion_CodeAndIsActiveTrueOrderByCode(String regionCode);
}
