package fr.qualitydiag.api.pricing;

import fr.qualitydiag.api.settings.SettingsRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class PricingSimulationService {

    private final PricingDiagnosticConfigRepository repo;
    private final SettingsRepository settingsRepository;

    public PricingSimulationService(PricingDiagnosticConfigRepository repo,
                                    SettingsRepository settingsRepository) {
        this.repo = repo;
        this.settingsRepository = settingsRepository;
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

    public static String formatPrice(int eurCents) {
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
        // Lire les paramètres de tarification depuis les settings
        int travelFeeCents       = settingInt("pricing.pack.travel_fee_cents",       6000);
        int travelFeeMaxItems    = settingInt("pricing.pack.travel_fee_max_items",    3);
        int tier1MinItems        = settingInt("pricing.pack.tier1_min_items",         5);
        int tier1RatePct         = settingInt("pricing.pack.tier1_rate_pct",          10);
        int tier2MinItems        = settingInt("pricing.pack.tier2_min_items",         6);
        int tier2RatePct         = settingInt("pricing.pack.tier2_rate_pct",          15);
        int tier3MinItems        = settingInt("pricing.pack.tier3_min_items",         7);
        int tier3RatePct         = settingInt("pricing.pack.tier3_rate_pct",          20);
        String excludedCodes     = settingStr("pricing.pack.excluded_codes",          "ASS");

        List<EstimateItem> items = new ArrayList<>();
        int packableSubtotal = 0;
        int nonPackableSubtotal = 0;
        boolean allFirm = true;
        List<String> caveats = new ArrayList<>();
        List<String> excludedList = List.of(excludedCodes.split(","));

        for (String slug : slugs) {
            SimulationResult sim = simulate(slug, surfaceSqm);
            items.add(new EstimateItem(
                    sim.diagnosticSlug(),
                    slug,
                    sim.priceEurCents(),
                    sim.label(),
                    sim.isEstimate()
            ));
            if (sim.priceEurCents() != null) {
                // Vérifier si ce diagnostic est exclu du sous-total packable (ex: ASS)
                boolean excluded = excludedList.stream()
                        .anyMatch(code -> slug.equalsIgnoreCase(code));
                if (excluded) {
                    nonPackableSubtotal += sim.priceEurCents();
                } else {
                    packableSubtotal += sim.priceEurCents();
                }
            }
            if (sim.isEstimate()) allFirm = false;
            if (sim.caveat() != null && !sim.caveat().isBlank()
                    && !caveats.contains(sim.caveat())) {
                caveats.add(sim.caveat());
            }
        }

        int subtotal = packableSubtotal + nonPackableSubtotal;

        // Appliquer la remise par palier sur le sous-total packable
        int discountPct = 0;
        int packableCount = (int) slugs.stream()
                .filter(s -> excludedList.stream().noneMatch(c -> s.equalsIgnoreCase(c)))
                .count();

        if (packableCount >= tier3MinItems) {
            discountPct = tier3RatePct;
        } else if (packableCount >= tier2MinItems) {
            discountPct = tier2RatePct;
        } else if (packableCount >= tier1MinItems) {
            discountPct = tier1RatePct;
        }

        int discountAmount = (packableSubtotal * discountPct) / 100;
        int discountedPackable = packableSubtotal - discountAmount;

        if (discountPct > 0) {
            caveats.add(0, "Remise pack -" + discountPct + "% appliquée sur " + packableCount + " diagnostics.");
        }

        // Frais de déplacement si ≤ seuil
        int travelFee = 0;
        if (slugs.size() <= travelFeeMaxItems && travelFeeCents > 0) {
            travelFee = travelFeeCents;
            items.add(new EstimateItem(
                    "deplacement",
                    "Frais de déplacement",
                    travelFeeCents,
                    formatPrice(travelFeeCents),
                    false
            ));
        }

        int total = discountedPackable + nonPackableSubtotal + travelFee;

        return new MultiEstimate(items, subtotal, total, allFirm, caveats);
    }

    private int settingInt(String key, int defaultValue) {
        return settingsRepository.findByKey(key)
                .map(s -> {
                    try { return Integer.parseInt(s.getValue()); }
                    catch (NumberFormatException e) { return defaultValue; }
                })
                .orElse(defaultValue);
    }

    private String settingStr(String key, String defaultValue) {
        return settingsRepository.findByKey(key)
                .map(s -> s.getValue())
                .orElse(defaultValue);
    }
}
