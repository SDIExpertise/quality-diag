package fr.qualitydiag.api.catalogue;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AssainissementStandalonePriceRepository extends JpaRepository<AssainissementStandalonePrice, UUID> {
    List<AssainissementStandalonePrice> findAllByOrderByPropertyAliasAscMinAreaSqmAsc();
}
