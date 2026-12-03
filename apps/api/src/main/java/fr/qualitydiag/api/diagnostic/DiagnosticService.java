package fr.qualitydiag.api.diagnostic;

import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.diagnostic.dto.DiagnosticTypeDto;
import fr.qualitydiag.api.diagnostic.dto.SimulateRequest;
import fr.qualitydiag.api.diagnostic.dto.SimulateResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class DiagnosticService {

    private final DiagnosticTypeRepository diagnosticTypeRepository;
    private final DiagnosticRuleRepository diagnosticRuleRepository;
    private final DiagnosticPricingRepository pricingRepository;

    public DiagnosticService(DiagnosticTypeRepository diagnosticTypeRepository,
                             DiagnosticRuleRepository diagnosticRuleRepository,
                             DiagnosticPricingRepository pricingRepository) {
        this.diagnosticTypeRepository = diagnosticTypeRepository;
        this.diagnosticRuleRepository = diagnosticRuleRepository;
        this.pricingRepository = pricingRepository;
    }

    public List<DiagnosticTypeDto> findAllPublicTypes() {
        return diagnosticTypeRepository.findByIsActiveTrueOrderBySortOrder()
                .stream().map(this::toDto).toList();
    }

    public List<DiagnosticTypeDto> findAllTypes() {
        return diagnosticTypeRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional
    public DiagnosticTypeDto createType(DiagnosticTypeDto req) {
        DiagnosticType dt = new DiagnosticType();
        dt.setSlug(req.slug());
        dt.setName(req.name());
        dt.setCategory(req.category());
        dt.setDescription(req.description());
        dt.setLegalBasis(req.legalBasis());
        dt.setDurationMinutes(req.durationMinutes());
        dt.setActive(req.isActive());
        dt.setSortOrder(req.sortOrder());
        return toDto(diagnosticTypeRepository.save(dt));
    }

    @Transactional
    public DiagnosticTypeDto updateType(UUID id, DiagnosticTypeDto req) {
        DiagnosticType dt = diagnosticTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("DiagnosticType", id));
        if (req.slug() != null) dt.setSlug(req.slug());
        if (req.name() != null) dt.setName(req.name());
        if (req.category() != null) dt.setCategory(req.category());
        if (req.description() != null) dt.setDescription(req.description());
        if (req.legalBasis() != null) dt.setLegalBasis(req.legalBasis());
        if (req.durationMinutes() != null) dt.setDurationMinutes(req.durationMinutes());
        dt.setActive(req.isActive());
        dt.setSortOrder(req.sortOrder());
        return toDto(diagnosticTypeRepository.save(dt));
    }

    public SimulateResponse simulate(SimulateRequest req) {
        List<DiagnosticRule> rules = diagnosticRuleRepository.findByIsActiveTrueOrderBySortOrder();
        List<SimulateResponse.DiagnosticSuggestion> suggestions = new ArrayList<>();

        for (DiagnosticRule rule : rules) {
            if (!ruleMatches(rule, req)) continue;

            DiagnosticType dt = rule.getDiagnosticType();
            BigDecimal estimatedPrice = findPrice(dt.getId(), req.surface());
            String priceNote = estimatedPrice == null ? "Sur devis" : null;

            suggestions.add(new SimulateResponse.DiagnosticSuggestion(
                    dt.getId(), dt.getSlug(), dt.getName(),
                    rule.isMandatory(), rule.getNotes(),
                    estimatedPrice, priceNote
            ));
        }

        return new SimulateResponse(suggestions);
    }

    private boolean ruleMatches(DiagnosticRule rule, SimulateRequest req) {
        if (rule.getProjectType() != null && !rule.getProjectType().equalsIgnoreCase(req.projectType())) {
            return false;
        }
        if (rule.getPropertyType() != null && !rule.getPropertyType().equalsIgnoreCase(req.propertyType())) {
            return false;
        }
        if (rule.getConstructionYearBefore() != null && req.constructionYear() != null
                && req.constructionYear() >= rule.getConstructionYearBefore()) {
            return false;
        }
        if (rule.getConstructionYearAfter() != null && req.constructionYear() != null
                && req.constructionYear() <= rule.getConstructionYearAfter()) {
            return false;
        }
        if (rule.getMinSurface() != null && req.surface() != null
                && req.surface().compareTo(rule.getMinSurface()) < 0) {
            return false;
        }
        if (rule.getMaxSurface() != null && req.surface() != null
                && req.surface().compareTo(rule.getMaxSurface()) > 0) {
            return false;
        }
        if (rule.getDepartmentCode() != null && req.departmentCode() != null
                && !rule.getDepartmentCode().equals(req.departmentCode())) {
            return false;
        }
        return true;
    }

    private BigDecimal findPrice(UUID typeId, BigDecimal surface) {
        List<DiagnosticPricing> pricings = pricingRepository.findByDiagnosticTypeIdAndIsActiveTrue(typeId);
        for (DiagnosticPricing pricing : pricings) {
            if (surface != null) {
                if (pricing.getMinSurface() != null && surface.compareTo(pricing.getMinSurface()) < 0) continue;
                if (pricing.getMaxSurface() != null && surface.compareTo(pricing.getMaxSurface()) > 0) continue;
            }
            return pricing.getBasePrice();
        }
        return null;
    }

    private DiagnosticTypeDto toDto(DiagnosticType dt) {
        return new DiagnosticTypeDto(dt.getId(), dt.getSlug(), dt.getName(), dt.getCategory(),
                dt.getDescription(), dt.getLegalBasis(), dt.getDurationMinutes(),
                dt.isActive(), dt.getSortOrder(), dt.getCreatedAt(), dt.getUpdatedAt());
    }
}
