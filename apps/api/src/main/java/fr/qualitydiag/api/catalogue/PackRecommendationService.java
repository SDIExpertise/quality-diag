package fr.qualitydiag.api.catalogue;

import fr.qualitydiag.api.catalogue.dto.PackRecommendationDto;
import fr.qualitydiag.api.diagnostic.DiagnosticType;
import fr.qualitydiag.api.diagnostic.DiagnosticTypeRepository;
import fr.qualitydiag.api.pricing.PricingSimulationService;
import fr.qualitydiag.api.settings.SettingsRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PackRecommendationService {

    // Seuil minimum de couverture : 80% des diagnostics du pack doivent être éligibles
    private static final double MIN_COVERAGE_RATIO = 0.80;

    private final PackRepository packRepository;
    private final PackDiagnosticTypeRepository packDiagnosticTypeRepository;
    private final DiagnosticTypeRepository diagnosticTypeRepository;
    private final PricingSimulationService pricingSimulationService;
    private final SettingsRepository settingsRepository;

    public PackRecommendationService(PackRepository packRepository,
                                     PackDiagnosticTypeRepository packDiagnosticTypeRepository,
                                     DiagnosticTypeRepository diagnosticTypeRepository,
                                     PricingSimulationService pricingSimulationService,
                                     SettingsRepository settingsRepository) {
        this.packRepository = packRepository;
        this.packDiagnosticTypeRepository = packDiagnosticTypeRepository;
        this.diagnosticTypeRepository = diagnosticTypeRepository;
        this.pricingSimulationService = pricingSimulationService;
        this.settingsRepository = settingsRepository;
    }

    /**
     * Recommande les packs pertinents pour une sélection donnée.
     *
     * @param selectedSlugs  slugs choisis par le client
     * @param eligibleSlugs  tous les slugs éligibles pour cette session
     * @param surfaceSqm     surface du bien (pour le calcul des prix)
     */
    public List<PackRecommendationDto> recommend(List<String> selectedSlugs,
                                                  List<String> eligibleSlugs,
                                                  Integer surfaceSqm) {
        if (eligibleSlugs == null || eligibleSlugs.isEmpty()) return List.of();

        // Index id → slug pour les diagnostic_types actifs
        Map<UUID, String> idToSlug = diagnosticTypeRepository.findByIsActiveTrueOrderBySortOrder()
                .stream()
                .collect(Collectors.toMap(DiagnosticType::getId, DiagnosticType::getSlug));

        // Paramètres de remise
        int tier1MinItems = settingInt("pricing.pack.tier1_min_items", 5);
        int tier1RatePct  = settingInt("pricing.pack.tier1_rate_pct",  10);
        int tier2MinItems = settingInt("pricing.pack.tier2_min_items", 6);
        int tier2RatePct  = settingInt("pricing.pack.tier2_rate_pct",  15);
        int tier3MinItems = settingInt("pricing.pack.tier3_min_items", 7);
        int tier3RatePct  = settingInt("pricing.pack.tier3_rate_pct",  20);
        String excludedCodes = settingStr("pricing.pack.excluded_codes", "ASS");
        List<String> excluded = List.of(excludedCodes.split(","));

        List<PackRecommendationDto> results = new ArrayList<>();

        for (Pack pack : packRepository.findAllByOrderBySortOrderAsc()) {
            if (!pack.isActive()) continue;

            // Résoudre les slugs du pack
            List<String> packSlugs = packDiagnosticTypeRepository
                    .findByIdPackIdOrderBySortOrderAsc(pack.getId())
                    .stream()
                    .map(pdt -> idToSlug.get(pdt.getId().getDiagnosticTypeId()))
                    .filter(s -> s != null)
                    .toList();

            if (packSlugs.isEmpty()) continue;

            // Diagnostics du pack qui sont éligibles pour cette session
            List<String> covered = packSlugs.stream()
                    .filter(eligibleSlugs::contains)
                    .toList();

            // Diagnostics du pack non éligibles (ex: gaz si immeuble récent)
            List<String> additional = packSlugs.stream()
                    .filter(s -> !eligibleSlugs.contains(s))
                    .toList();

            // Vérifier le seuil de couverture
            double coverageRatio = packSlugs.isEmpty() ? 0
                    : (double) covered.size() / packSlugs.size();
            if (coverageRatio < MIN_COVERAGE_RATIO) continue;

            // Prix unitaire = somme des prix individuels des diagnostics couverts
            int unitTotal = 0;
            boolean anyEstimate = false;
            for (String slug : covered) {
                PricingSimulationService.SimulationResult sim =
                        pricingSimulationService.simulate(slug, surfaceSqm);
                if (sim.priceEurCents() != null) {
                    unitTotal += sim.priceEurCents();
                } else {
                    anyEstimate = true;
                }
            }

            // Prix pack : prix fixe override ou calcul par palier de remise
            int packTotal;
            int discountPct;

            if (pack.getPackPriceCents() != null) {
                packTotal = pack.getPackPriceCents();
                discountPct = unitTotal > 0
                        ? (int) Math.round((1.0 - (double) packTotal / unitTotal) * 100)
                        : 0;
            } else {
                // Palier de remise standard
                long packableCount = covered.stream()
                        .filter(s -> excluded.stream().noneMatch(c -> s.equalsIgnoreCase(c)))
                        .count();

                if (packableCount >= tier3MinItems)      discountPct = tier3RatePct;
                else if (packableCount >= tier2MinItems) discountPct = tier2RatePct;
                else if (packableCount >= tier1MinItems) discountPct = tier1RatePct;
                else                                     discountPct = 0;

                int packableTotal = covered.stream()
                        .filter(s -> excluded.stream().noneMatch(c -> s.equalsIgnoreCase(c)))
                        .mapToInt(s -> {
                            var sim = pricingSimulationService.simulate(s, surfaceSqm);
                            return sim.priceEurCents() != null ? sim.priceEurCents() : 0;
                        }).sum();

                int nonPackableTotal = covered.stream()
                        .filter(s -> excluded.stream().anyMatch(c -> s.equalsIgnoreCase(c)))
                        .mapToInt(s -> {
                            var sim = pricingSimulationService.simulate(s, surfaceSqm);
                            return sim.priceEurCents() != null ? sim.priceEurCents() : 0;
                        }).sum();

                int discountAmount = (packableTotal * discountPct) / 100;
                packTotal = (packableTotal - discountAmount) + nonPackableTotal;
            }

            int savings = unitTotal - packTotal;
            if (savings <= 0) continue;

            results.add(new PackRecommendationDto(
                    pack.getSlug(),
                    pack.getName(),
                    packSlugs,
                    covered,
                    additional,
                    unitTotal,
                    packTotal,
                    savings,
                    discountPct,
                    !anyEstimate
            ));
        }

        return results;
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
