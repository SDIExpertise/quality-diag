package fr.qualitydiag.api.geography;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Importe le référentiel des communes IDF depuis {@code classpath:data/communes-idf.json}
 * au démarrage de l'application. Idempotent : skip si la table {@code communes} est déjà peuplée.
 * Pour forcer un ré-import, tronquer la table et redémarrer.
 */
@Service
public class GeographyImportService {

    private static final Logger log = LoggerFactory.getLogger(GeographyImportService.class);

    private final CommuneRepository communeRepository;
    private final DepartmentRepository departmentRepository;
    private final ObjectMapper objectMapper;

    public GeographyImportService(CommuneRepository communeRepository,
                                  DepartmentRepository departmentRepository,
                                  ObjectMapper objectMapper) {
        this.communeRepository = communeRepository;
        this.departmentRepository = departmentRepository;
        this.objectMapper = objectMapper;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onStartup() {
        try {
            if (communeRepository.count() > 0) {
                log.info("Geography: {} communes déjà en base, import skippé.", communeRepository.count());
                return;
            }
            importCommunes();
        } catch (Exception e) {
            log.error("Geography: import des communes IDF échoué", e);
        }
    }

    @Transactional
    public int importCommunes() throws Exception {
        ClassPathResource res = new ClassPathResource("data/communes-idf.json");
        if (!res.exists()) {
            log.warn("Geography: data/communes-idf.json absent, aucun import effectué.");
            return 0;
        }

        // Charge les 8 départements IDF seedés par la migration V6
        Map<String, Department> depByCode = new java.util.HashMap<>();
        for (Department d : departmentRepository.findAll()) {
            depByCode.put(d.getCode(), d);
        }

        int inserted = 0;
        try (InputStream in = res.getInputStream()) {
            JsonNode root = objectMapper.readTree(in);
            Iterator<Map.Entry<String, JsonNode>> departments = root.fields();
            while (departments.hasNext()) {
                Map.Entry<String, JsonNode> entry = departments.next();
                String depCode = entry.getKey();
                Department dep = depByCode.get(depCode);
                if (dep == null) {
                    log.warn("Geography: département {} manquant en base, skip", depCode);
                    continue;
                }
                List<Commune> batch = new ArrayList<>();
                for (JsonNode node : entry.getValue()) {
                    Commune c = toEntity(node, dep);
                    if (c != null) batch.add(c);
                }
                communeRepository.saveAll(batch);
                inserted += batch.size();
                log.info("Geography: {} communes importées pour le département {}", batch.size(), depCode);
            }
        }
        log.info("Geography: import terminé, {} communes au total.", inserted);
        return inserted;
    }

    private Commune toEntity(JsonNode node, Department dep) {
        String insee = optText(node, "inseeCode");
        String name = optText(node, "name");
        if (insee == null || name == null) return null;

        Commune c = new Commune();
        c.setDepartment(dep);
        c.setInseeCode(insee);
        c.setName(name);
        c.setNameNormalized(normalize(name));

        List<String> cps = new ArrayList<>();
        if (node.has("postalCodes") && node.get("postalCodes").isArray()) {
            for (JsonNode cp : node.get("postalCodes")) cps.add(cp.asText());
        }
        c.setPostalCodes(cps.toArray(new String[0]));

        if (node.hasNonNull("latitude")) {
            c.setLatitude(BigDecimal.valueOf(node.get("latitude").asDouble()));
        }
        if (node.hasNonNull("longitude")) {
            c.setLongitude(BigDecimal.valueOf(node.get("longitude").asDouble()));
        }
        c.setActive(true);
        c.setCoverageStatus(CoverageStatus.COVERED);
        return c;
    }

    private static String optText(JsonNode node, String field) {
        return node.hasNonNull(field) ? node.get(field).asText() : null;
    }

    /**
     * Normalise un nom de commune : minuscules, sans accent, apostrophes et tirets → espace.
     * "Saint-Étienne-du-Rouvray" → "saint etienne du rouvray"
     */
    public static String normalize(String input) {
        if (input == null) return "";
        String lower = input.toLowerCase(Locale.FRENCH);
        String stripped = Normalizer.normalize(lower, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        return stripped.replaceAll("[\\-'’]", " ").replaceAll("\\s+", " ").trim();
    }
}
