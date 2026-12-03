package fr.qualitydiag.api.report;

import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.customer.CustomerRepository;
import fr.qualitydiag.api.diagnostic.DiagnosticTypeRepository;
import fr.qualitydiag.api.property.PropertyRepository;
import fr.qualitydiag.api.report.dto.ReportDto;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final CustomerRepository customerRepository;
    private final PropertyRepository propertyRepository;
    private final DiagnosticTypeRepository diagnosticTypeRepository;

    public ReportService(ReportRepository reportRepository,
                         CustomerRepository customerRepository,
                         PropertyRepository propertyRepository,
                         DiagnosticTypeRepository diagnosticTypeRepository) {
        this.reportRepository = reportRepository;
        this.customerRepository = customerRepository;
        this.propertyRepository = propertyRepository;
        this.diagnosticTypeRepository = diagnosticTypeRepository;
    }

    public PageResponse<ReportDto> findAll(Pageable pageable) {
        return PageResponse.from(reportRepository.findAll(pageable).map(this::toDto));
    }

    @Transactional
    public ReportDto create(CreateReportRequest req) {
        Report r = new Report();
        r.setInterventionId(req.interventionId());
        customerRepository.findById(req.customerId()).ifPresent(r::setCustomer);
        if (req.propertyId() != null) propertyRepository.findById(req.propertyId()).ifPresent(r::setProperty);
        if (req.diagnosticTypeId() != null) diagnosticTypeRepository.findById(req.diagnosticTypeId()).ifPresent(r::setDiagnosticType);
        r.setTitle(req.title());
        r.setFilePath(req.filePath());
        r.setMimeType(req.mimeType());
        r.setValidUntil(req.validUntil());
        return toDto(reportRepository.save(r));
    }

    public ReportDto findById(UUID id) {
        return toDto(getReport(id));
    }

    public String getDownloadUrl(UUID id) {
        Report r = getReport(id);
        return r.getFilePath() != null ? r.getFilePath() : "No file available";
    }

    private Report getReport(UUID id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Report", id));
    }

    ReportDto toDto(Report r) {
        return new ReportDto(r.getId(), r.getInterventionId(),
                r.getCustomer() != null ? r.getCustomer().getId() : null,
                r.getProperty() != null ? r.getProperty().getId() : null,
                r.getDiagnosticType() != null ? r.getDiagnosticType().getId() : null,
                r.getStatus(), r.getTitle(), r.getFilePath(), r.getFileSizeBytes(),
                r.getMimeType(), r.getValidUntil(), r.getAvailableAt(), r.getTransmittedAt(),
                r.getCreatedAt(), r.getUpdatedAt());
    }

    public record CreateReportRequest(
            UUID interventionId,
            UUID customerId,
            UUID propertyId,
            UUID diagnosticTypeId,
            String title,
            String filePath,
            String mimeType,
            java.time.LocalDate validUntil
    ) {}
}
