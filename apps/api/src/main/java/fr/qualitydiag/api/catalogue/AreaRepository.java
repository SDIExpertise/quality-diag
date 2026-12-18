package fr.qualitydiag.api.catalogue;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AreaRepository extends JpaRepository<Area, UUID> {
    List<Area> findAllByOrderBySortOrderAsc();
    List<Area> findByPropertyCategoryIdOrderBySortOrder(UUID categoryId);
}
