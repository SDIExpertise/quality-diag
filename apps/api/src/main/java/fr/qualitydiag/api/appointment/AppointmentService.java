package fr.qualitydiag.api.appointment;

import fr.qualitydiag.api.appointment.dto.AppointmentDto;
import fr.qualitydiag.api.appointment.dto.AvailabilityResponse;
import fr.qualitydiag.api.appointment.dto.CreateAppointmentRequest;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.customer.CustomerRepository;
import fr.qualitydiag.api.diagnostic.DiagnosticTypeRepository;
import fr.qualitydiag.api.property.PropertyRepository;
import fr.qualitydiag.api.user.UserRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final CustomerRepository customerRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final DiagnosticTypeRepository diagnosticTypeRepository;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              CustomerRepository customerRepository,
                              PropertyRepository propertyRepository,
                              UserRepository userRepository,
                              DiagnosticTypeRepository diagnosticTypeRepository) {
        this.appointmentRepository = appointmentRepository;
        this.customerRepository = customerRepository;
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
        this.diagnosticTypeRepository = diagnosticTypeRepository;
    }

    public PageResponse<AppointmentDto> findAll(Pageable pageable) {
        return PageResponse.from(appointmentRepository.findAll(pageable).map(this::toDto));
    }

    @Transactional
    public AppointmentDto create(CreateAppointmentRequest req) {
        Appointment a = new Appointment();
        applyRequest(a, req);
        return toDto(appointmentRepository.save(a));
    }

    public AppointmentDto findById(UUID id) {
        return toDto(getAppointment(id));
    }

    @Transactional
    public AppointmentDto update(UUID id, CreateAppointmentRequest req) {
        Appointment a = getAppointment(id);
        a.getDiagnostics().clear();
        applyRequest(a, req);
        return toDto(appointmentRepository.save(a));
    }

    @Transactional
    public void delete(UUID id) {
        Appointment a = getAppointment(id);
        a.setDeletedAt(OffsetDateTime.now());
        appointmentRepository.save(a);
    }

    public AvailabilityResponse getAvailability() {
        List<AvailabilityResponse.TimeSlot> slots = new ArrayList<>();
        OffsetDateTime now = OffsetDateTime.now();
        for (int i = 1; i <= 7; i++) {
            OffsetDateTime day = now.plusDays(i).withHour(9).withMinute(0).withSecond(0).withNano(0);
            slots.add(new AvailabilityResponse.TimeSlot(day, day.plusHours(1)));
            slots.add(new AvailabilityResponse.TimeSlot(day.plusHours(2), day.plusHours(3)));
        }
        return new AvailabilityResponse(slots);
    }

    private void applyRequest(Appointment a, CreateAppointmentRequest req) {
        customerRepository.findById(req.customerId()).ifPresent(a::setCustomer);
        if (req.propertyId() != null) propertyRepository.findById(req.propertyId()).ifPresent(a::setProperty);
        if (req.diagnosticianId() != null) userRepository.findById(req.diagnosticianId()).ifPresent(a::setDiagnostician);
        a.setScheduledAt(req.scheduledAt());
        a.setDurationMinutes(req.durationMinutes() > 0 ? req.durationMinutes() : 60);
        a.setAddressLine1(req.addressLine1());
        a.setAddressLine2(req.addressLine2());
        a.setCity(req.city());
        a.setPostalCode(req.postalCode());
        a.setInstructions(req.instructions());

        if (req.diagnosticTypeIds() != null) {
            for (UUID dtId : req.diagnosticTypeIds()) {
                diagnosticTypeRepository.findById(dtId).ifPresent(dt -> {
                    AppointmentDiagnostic ad = new AppointmentDiagnostic();
                    ad.setAppointment(a);
                    ad.setDiagnosticType(dt);
                    a.getDiagnostics().add(ad);
                });
            }
        }
    }

    private Appointment getAppointment(UUID id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", id));
    }

    AppointmentDto toDto(Appointment a) {
        List<UUID> dtIds = a.getDiagnostics().stream()
                .map(ad -> ad.getDiagnosticType().getId()).toList();
        return new AppointmentDto(a.getId(),
                a.getCustomer() != null ? a.getCustomer().getId() : null,
                a.getProperty() != null ? a.getProperty().getId() : null,
                a.getDiagnostician() != null ? a.getDiagnostician().getId() : null,
                a.getStatus(), a.getScheduledAt(), a.getDurationMinutes(),
                a.getAddressLine1(), a.getAddressLine2(), a.getCity(), a.getPostalCode(),
                a.getInstructions(), dtIds, a.getCreatedAt(), a.getUpdatedAt());
    }
}
