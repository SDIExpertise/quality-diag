package fr.qualitydiag.api.pricing;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class PricingSimulationService {

    private final PricingDiagnosticConfigRepository repo;

    public PricingSimulationService(PricingDiagnosticConfigRepository repo) {
        this.repo = repo;
    }

    public record SimulationResult(
            String diagnosticSlug,
            /** Null = prix sur devis */
            Integer priceEurCents,
            String label,
            boolean isEstimate,
            String caveat
    ) {}

    public SimulationResult simulate(String diagnosticSlug, Integer surfaceSqm) {
        Optional<PricingDiagnosticConfig> opt = repo.findByDiagnosticSlugAndIsActiveTrue(diagnosticSlug);

        if (opt.isEmpty()) {
            return new SimulationResult(diagnosticSlug, null, "Prix sur devis", true,
                    "Ce diagnostic nécessite une analyse personnalisée.");
        }

        PricingDiagnosticConfig cfg = opt.get();

        if (cfg.getBasePriceEurCents() == 0) {
            return new SimulationResult(diagnosticSlug, null, "Prix sur devis", true,
                    "Ce diagnostic nécessite une analyse personnalisée. Contactez-nous pour un devis.");
        }

        int price = computePrice(cfg, surfaceSqm);
        String label = formatPrice(price);
        String caveat = cfg.isEstimate()
                ? "Tarif indicatif — confirmé lors de la qualification de votre bien."
                : "Tarif ferme.";

        return new SimulationResult(diagnosticSlug, price, label, cfg.isEstimate(), caveat);
    }

    private int computePrice(PricingDiagnosticConfig cfg, Integer surfaceSqm) {
        if (!"SURFACE_TIERS".equals(cfg.getPricingMethod())
                || cfg.getSurfaceTiers() == null
                || cfg.getSurfaceTiers().isEmpty()
                || surfaceSqm == null) {
            return cfg.getBasePriceEurCents();
        }

        List<Map<String, Object>> tiers = cfg.getSurfaceTiers();
        for (Map<String, Object> tier : tiers) {
            Object maxSqmObj = tier.get("maxSqm");
            if (maxSqmObj == null) {
                // Tranche catch-all (pas de maxSqm)
                return toInt(tier.get("priceEurCents"), cfg.getBasePriceEurCents());
            }
            int maxSqm = toInt(maxSqmObj, Integer.MAX_VALUE);
            if (surfaceSqm <= maxSqm) {
                return toInt(tier.get("priceEurCents"), cfg.getBasePriceEurCents());
            }
        }
        return cfg.getBasePriceEurCents();
    }

    private static int toInt(Object val, int fallback) {
        if (val instanceof Number n) return n.intValue();
        return fallback;
    }

    private static String formatPrice(int eurCents) {
        if (eurCents % 100 == 0) {
            return (eurCents / 100) + " €";
        }
        return String.format("%d,%02d €", eurCents / 100, eurCents % 100);
    }

    // ── Multi-estimation ──────────────────────────────────────────────────────

    public record MultiEstimate(
            List<EstimateItem> items,
            int subtotalEurCents,
            int totalEurCents,
            boolean isFirm,
            List<String> caveats
    ) {}

    public record EstimateItem(
            String slug,
            String name,
            /** Null = prix sur devis */
            Integer priceEurCents,
            String label,
            boolean isEstimate
    ) {}

    public MultiEstimate estimateMulti(List<String> slugs, Integer surfaceSqm) {
        List<EstimateItem> items = new ArrayList<>();
        int subtotal = 0;
        boolean allFirm = true;
        List<String> caveats = new ArrayList<>();

        for (String slug : slugs) {
            SimulationResult sim = simulate(slug, surfaceSqm);
            items.add(new EstimateItem(
                    sim.diagnosticSlug(),
                    slug,          // name filled by caller or left as slug — service has no ContentDiagnostic dep
                    sim.priceEurCents(),
                    sim.label(),
                    sim.isEstimate()
            ));
            if (sim.priceEurCents() != null) {
                subtotal += sim.priceEurCents();
            }
            if (sim.isEstimate()) {
                allFirm = false;
            }
            if (sim.caveat() != null && !sim.caveat().isBlank()
                    && !caveats.contains(sim.caveat())) {
                caveats.add(sim.caveat());
            }
        }

        return new MultiEstimate(items, subtotal, subtotal, allFirm, caveats);
    }
}
