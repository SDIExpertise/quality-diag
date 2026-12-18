package fr.qualitydiag.api.pricing;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * Sème une grille tarifaire initiale (tarifs indicatifs à ajuster par Quality'Diag).
 * Idempotent — skip si la table est déjà peuplée.
 */
@Service
public class PricingSeedService {

    private static final Logger log = LoggerFactory.getLogger(PricingSeedService.class);

    private final PricingDiagnosticConfigRepository repo;

    public PricingSeedService(PricingDiagnosticConfigRepository repo) {
        this.repo = repo;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void onStartup() {
        if (repo.countByIsActiveTrue() > 0) return;
        log.info("PricingSeed: seed des configs tarifaires…");

        // ── Tarifs avec tranches surface (SURFACE_TIERS) ──────────────
        // Format tiers : [{maxSqm: X, priceEurCents: Y}, ..., {priceEurCents: Z}] (dernier = ≥ précédent)
        save("dpe", "SURFACE_TIERS", 9000, 9000,
            List.of(
                Map.of("maxSqm", 50,  "priceEurCents", 9000),
                Map.of("maxSqm", 100, "priceEurCents", 11000),
                Map.of("maxSqm", 150, "priceEurCents", 13000),
                Map.of("priceEurCents", 15000)));

        save("audit-energetique", "SURFACE_TIERS", 60000, 60000,
            List.of(
                Map.of("maxSqm", 100, "priceEurCents", 60000),
                Map.of("maxSqm", 200, "priceEurCents", 75000),
                Map.of("priceEurCents", 90000)));

        save("amiante", "SURFACE_TIERS", 12000, 12000,
            List.of(
                Map.of("maxSqm", 50,  "priceEurCents", 12000),
                Map.of("maxSqm", 100, "priceEurCents", 15000),
                Map.of("priceEurCents", 18000)));

        save("amiante-avant-travaux", "SURFACE_TIERS", 25000, 25000,
            List.of(
                Map.of("maxSqm", 50,  "priceEurCents", 25000),
                Map.of("maxSqm", 150, "priceEurCents", 35000),
                Map.of("priceEurCents", 50000)));

        save("plomb", "SURFACE_TIERS", 13000, 13000,
            List.of(
                Map.of("maxSqm", 50,  "priceEurCents", 13000),
                Map.of("maxSqm", 100, "priceEurCents", 17000),
                Map.of("priceEurCents", 22000)));

        save("electricite", "SURFACE_TIERS", 11000, 11000,
            List.of(
                Map.of("maxSqm", 50,  "priceEurCents", 11000),
                Map.of("maxSqm", 100, "priceEurCents", 14000),
                Map.of("priceEurCents", 17000)));

        save("infiltrometrie", "SURFACE_TIERS", 35000, 35000,
            List.of(
                Map.of("maxSqm", 100, "priceEurCents", 35000),
                Map.of("maxSqm", 200, "priceEurCents", 45000),
                Map.of("priceEurCents", 55000)));

        save("imagerie-thermique", "SURFACE_TIERS", 25000, 25000,
            List.of(
                Map.of("maxSqm", 100, "priceEurCents", 25000),
                Map.of("priceEurCents", 35000)));

        // ── Tarifs fixes ──────────────────────────────────────────────
        saveFixed("gaz",                    9000);
        saveFixed("termites",               9000);
        saveFixed("erp",                    4000);
        saveFixed("ensa",                   4000);
        saveFixed("loi-carrez",             8000);
        saveFixed("loi-boutin",             7000);
        saveFixed("assainissement-collectif",   15000);
        saveFixed("assainissement-non-collectif", 18000);
        saveFixed("dta",                    0); // prix sur devis
        saveFixed("dtg",                    0);
        saveFixed("pppt",                   0);
        saveFixed("etat-des-lieux",         9000);
        saveFixed("dpe-tertiaire",          0); // prix sur devis
        saveFixed("expertise-technique",    0);

        log.info("PricingSeed: {} configs tarifaires seedées.", repo.countByIsActiveTrue());
    }

    private void save(String slug, String method, int baseEurCents, int minEurCents,
                      List<Map<String, Object>> tiers) {
        PricingDiagnosticConfig c = new PricingDiagnosticConfig();
        c.setDiagnosticSlug(slug);
        c.setPricingMethod(method);
        c.setBasePriceEurCents(baseEurCents);
        c.setMinPriceEurCents(minEurCents);
        c.setSurfaceTiers(tiers);
        repo.save(c);
    }

    private void saveFixed(String slug, int priceEurCents) {
        PricingDiagnosticConfig c = new PricingDiagnosticConfig();
        c.setDiagnosticSlug(slug);
        c.setPricingMethod("FIXED");
        c.setBasePriceEurCents(priceEurCents);
        c.setMinPriceEurCents(priceEurCents);
        // isEstimate=true, prix à confirmer par Quality'Diag
        repo.save(c);
    }
}
