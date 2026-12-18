package fr.qualitydiag.api.diagnostic;

import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.diagnostic.dto.DiagnosticTypeDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class DiagnosticService {

    private final DiagnosticTypeRepository diagnosticTypeRepository;

    public DiagnosticService(DiagnosticTypeRepository diagnosticTypeRepository) {
        this.diagnosticTypeRepository = diagnosticTypeRepository;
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
        dt.setCode(req.code());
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
        if (req.code() != null) dt.setCode(req.code());
        if (req.name() != null) dt.setName(req.name());
        if (req.category() != null) dt.setCategory(req.category());
        if (req.description() != null) dt.setDescription(req.description());
        if (req.legalBasis() != null) dt.setLegalBasis(req.legalBasis());
        if (req.durationMinutes() != null) dt.setDurationMinutes(req.durationMinutes());
        dt.setActive(req.isActive());
        dt.setSortOrder(req.sortOrder());
        return toDto(diagnosticTypeRepository.save(dt));
    }

    private DiagnosticTypeDto toDto(DiagnosticType dt) {
        return new DiagnosticTypeDto(dt.getId(), dt.getSlug(), dt.getCode(), dt.getName(), dt.getCategory(),
                dt.getDescription(), dt.getLegalBasis(), dt.getDurationMinutes(),
                dt.isActive(), dt.getSortOrder(), dt.getCreatedAt(), dt.getUpdatedAt());
    }
}
