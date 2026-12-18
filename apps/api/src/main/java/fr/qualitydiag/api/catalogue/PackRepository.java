package fr.qualitydiag.api.catalogue;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PackRepository extends JpaRepository<Pack, UUID> {
    List<Pack> findAllByOrderBySortOrderAsc();
}
