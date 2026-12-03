package fr.qualitydiag.api.prospect;

import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.prospect.dto.*;
import fr.qualitydiag.api.user.User;
import fr.qualitydiag.api.user.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ProspectService {

    private final ProspectRepository prospectRepository;
    private final ProspectEventRepository prospectEventRepository;
    private final UserRepository userRepository;

    public ProspectService(ProspectRepository prospectRepository,
                           ProspectEventRepository prospectEventRepository,
                           UserRepository userRepository) {
        this.prospectRepository = prospectRepository;
        this.prospectEventRepository = prospectEventRepository;
        this.userRepository = userRepository;
    }

    public PageResponse<ProspectDto> findAll(Pageable pageable) {
        Page<Prospect> page = prospectRepository.findAll(pageable);
        return PageResponse.from(page.map(this::toDto));
    }

    @Transactional
    public ProspectDto create(CreateProspectRequest req) {
        Prospect p = new Prospect();
        p.setFirstName(req.firstName());
        p.setLastName(req.lastName());
        p.setEmail(req.email());
        p.setPhone(req.phone());
        p.setCompany(req.company());
        if (req.source() != null) p.setSource(req.source());
        p.setNotes(req.notes());
        return toDto(prospectRepository.save(p));
    }

    public ProspectDto findById(UUID id) {
        return toDto(getProspect(id));
    }

    @Transactional
    public ProspectDto update(UUID id, UpdateProspectRequest req) {
        Prospect p = getProspect(id);
        if (req.firstName() != null) p.setFirstName(req.firstName());
        if (req.lastName() != null) p.setLastName(req.lastName());
        if (req.email() != null) p.setEmail(req.email());
        if (req.phone() != null) p.setPhone(req.phone());
        if (req.company() != null) p.setCompany(req.company());
        if (req.source() != null) p.setSource(req.source());
        if (req.status() != null) p.setStatus(req.status());
        if (req.notes() != null) p.setNotes(req.notes());
        if (req.assignedToId() != null) {
            User user = userRepository.findById(req.assignedToId()).orElse(null);
            p.setAssignedTo(user);
        }
        return toDto(prospectRepository.save(p));
    }

    @Transactional
    public void delete(UUID id) {
        Prospect p = getProspect(id);
        p.setDeletedAt(OffsetDateTime.now());
        prospectRepository.save(p);
    }

    public List<ProspectEventDto> getEvents(UUID prospectId) {
        getProspect(prospectId);
        return prospectEventRepository.findByProspectIdOrderByCreatedAtDesc(prospectId)
                .stream().map(this::toEventDto).toList();
    }

    @Transactional
    public ProspectEventDto addEvent(UUID prospectId, CreateEventRequest req) {
        Prospect p = getProspect(prospectId);
        ProspectEvent event = new ProspectEvent();
        event.setProspect(p);
        event.setEventType(req.eventType());
        event.setDescription(req.description());
        return toEventDto(prospectEventRepository.save(event));
    }

    private Prospect getProspect(UUID id) {
        return prospectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Prospect", id));
    }

    private ProspectDto toDto(Prospect p) {
        return new ProspectDto(
                p.getId(), p.getFirstName(), p.getLastName(), p.getEmail(),
                p.getPhone(), p.getCompany(), p.getSource(), p.getStatus(),
                p.getAssignedTo() != null ? p.getAssignedTo().getId() : null,
                p.getNotes(), p.getCreatedAt(), p.getUpdatedAt()
        );
    }

    private ProspectEventDto toEventDto(ProspectEvent e) {
        return new ProspectEventDto(
                e.getId(),
                e.getProspect().getId(),
                e.getUser() != null ? e.getUser().getId() : null,
                e.getEventType(),
                e.getDescription(),
                e.getCreatedAt()
        );
    }

    public record ProspectEventDto(
            UUID id, UUID prospectId, UUID userId,
            String eventType, String description, OffsetDateTime createdAt
    ) {}

    public record CreateEventRequest(String eventType, String description) {}
}
