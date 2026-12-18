package fr.qualitydiag.api.geography;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CommuneRepository extends JpaRepository<Commune, UUID> {

    Optional<Commune> findByInseeCode(String inseeCode);

    /**
     * Recherche par préfixe du nom normalisé (accent-insensible, lowercase).
     * Ex. "saint gratien" matche "Saint-Gratien", "Les Lilas" → "les lilas".
     */
    @Query("SELECT c FROM Commune c " +
           "WHERE c.isActive = true AND c.nameNormalized LIKE :prefix " +
           "ORDER BY LENGTH(c.name), c.name")
    List<Commune> searchByNamePrefix(@Param("prefix") String prefix, Pageable pageable);

    /**
     * Recherche par code postal (exact ou préfixe), via opérateur ANY sur text[].
     * Un code postal peut couvrir plusieurs communes → plusieurs résultats possibles.
     */
    @Query(value = "SELECT * FROM communes " +
                   "WHERE is_active = true AND EXISTS (" +
                   "  SELECT 1 FROM UNNEST(postal_codes) pc WHERE pc LIKE :prefix" +
                   ") ORDER BY name LIMIT :limit",
           nativeQuery = true)
    List<Commune> searchByPostalCodePrefix(@Param("prefix") String prefix, @Param("limit") int limit);

    long countByIsActive(boolean isActive);

    long countByDepartment_CodeAndIsActiveTrue(String departmentCode);
}
