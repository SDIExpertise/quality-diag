package fr.qualitydiag.api.intervention;

import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.customer.CustomerRepository;
import fr.qualitydiag.api.diagnostic.DiagnosticTypeRepository;
import fr.qualitydiag.api.intervention.dto.CreateInterventionRequest;
import fr.qualitydiag.api.intervention.dto.InterventionDto;
import fr.qualitydiag.api.property.PropertyRepository;
import fr.qualitydiag.api.user.UserRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class InterventionService {

    private final InterventionRepository interventionRepository;
    private final CustomerRepository customerRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final DiagnosticTypeRepository diagnosticTypeRepository;

    public InterventionService(InterventionRepository interventionRepository,
                               CustomerRepository customerRepository,
                               PropertyRepository propertyRepository,
                               UserRepository userRepository,
                               DiagnosticTypeRepository diagnosticTypeRepository) {
        this.interventionRepository = interventionRepository;
        this.customerRepository = customerRepository;
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
        this.diagnosticTypeRepository = diagnosticTypeRepository;
    }

    public PageResponse<InterventionDto> findAll(Pageable pageable) {
        return PageResponse.from(interventionRepository.findAll(pageable).map(this::toDto));
    }

    @Transactional
    public InterventionDto create(CreateInterventionRequest req) {
        Intervention i = new Intervention();
        applyRequest(i, req);
        return toDto(interventionRepository.save(i));
    }

    public InterventionDto findById(UUID id) {
        return toDto(getIntervention(id));
    }

    @Transactional
    public InterventionDto update(UUID id, CreateInterventionRequest req) {
        Intervention i = getIntervention(id);
        i.getDiagnostics().clear();
        applyRequest(i, req);
        return toDto(interventionRepository.save(i));
    }

    @Transactional
    public InterventionDto updateStatus(UUID id, InterventionStatus status) {
        Intervention i = getIntervention(id);
        i.setStatus(status);
        return toDto(interventionRepository.save(i));
    }

    private void applyRequest(Intervention i, CreateInterventionRequest req) {
        i.setQuoteId(req.quoteId());
        i.setAppointmentId(req.appointmentId());
        customerRepository.findById(req.customerId()).ifPresent(i::setCustomer);
        if (req.propertyId() != null) propertyRepository.findById(req.propertyId()).ifPresent(i::setProperty);
        if (req.diagnosticianId() != null) userRepository.findById(req.diagnosticianId()).ifPresent(i::setDiagnostician);
        i.setScheduledAt(req.scheduledAt());
        i.setDurationMinutes(req.durationMinutes());
        i.setAddressLine1(req.addressLine1());
        i.setAddressLine2(req.addressLine2());
        i.setCity(req.city());
        i.setPostalCode(req.postalCode());
        i.setInternalNotes(req.internalNotes());

        if (req.diagnosticTypeIds() != null) {
            for (UUID dtId : req.diagnosticTypeIds()) {
                diagnosticTypeRepository.findById(dtId).ifPresent(dt -> {
                    InterventionDiagnostic id2 = new InterventionDiagnostic();
                    id2.setIntervention(i);
                    id2.setDiagnosticType(dt);
                    i.getDiagnostics().add(id2);
                });
            }
        }
    }

    private Intervention getIntervention(UUID id) {
        return interventionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Intervention", id));
    }

    InterventionDto toDto(Intervention i) {
        List<UUID> dtIds = i.getDiagnostics().stream()
                .map(d -> d.getDiagnosticType().getId()).toList();
        return new InterventionDto(i.getId(), i.getQuoteId(), i.getAppointmentId(),
                i.getCustomer() != null ? i.getCustomer().getId() : null,
                i.getProperty() != null ? i.getProperty().getId() : null,
                i.getDiagnostician() != null ? i.getDiagnostician().getId() : null,
                i.getStatus(), i.getScheduledAt(), i.getDurationMinutes(),
                i.getAddressLine1(), i.getAddressLine2(), i.getCity(), i.getPostalCode(),
                i.getInternalNotes(), dtIds, i.getCreatedAt(), i.getUpdatedAt());
    }
}
