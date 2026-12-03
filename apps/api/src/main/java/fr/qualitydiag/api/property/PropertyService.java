package fr.qualitydiag.api.property;

import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.customer.Customer;
import fr.qualitydiag.api.customer.CustomerRepository;
import fr.qualitydiag.api.property.dto.CreatePropertyRequest;
import fr.qualitydiag.api.property.dto.PropertyDto;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final CustomerRepository customerRepository;

    public PropertyService(PropertyRepository propertyRepository, CustomerRepository customerRepository) {
        this.propertyRepository = propertyRepository;
        this.customerRepository = customerRepository;
    }

    public PageResponse<PropertyDto> findAll(Pageable pageable) {
        return PageResponse.from(propertyRepository.findAll(pageable).map(this::toDto));
    }

    @Transactional
    public PropertyDto create(CreatePropertyRequest req) {
        Property p = new Property();
        applyRequest(p, req);
        return toDto(propertyRepository.save(p));
    }

    public PropertyDto findById(UUID id) {
        return toDto(getProperty(id));
    }

    @Transactional
    public PropertyDto update(UUID id, CreatePropertyRequest req) {
        Property p = getProperty(id);
        applyRequest(p, req);
        return toDto(propertyRepository.save(p));
    }

    @Transactional
    public void delete(UUID id) {
        Property p = getProperty(id);
        p.setDeletedAt(OffsetDateTime.now());
        propertyRepository.save(p);
    }

    public List<PropertyDto> findByCustomer(UUID customerId) {
        return propertyRepository.findByCustomerId(customerId).stream().map(this::toDto).toList();
    }

    private void applyRequest(Property p, CreatePropertyRequest req) {
        if (req.customerId() != null) {
            Customer c = customerRepository.findById(req.customerId()).orElse(null);
            p.setCustomer(c);
        }
        p.setType(req.type());
        p.setAddressLine1(req.addressLine1());
        p.setAddressLine2(req.addressLine2());
        p.setCity(req.city());
        p.setPostalCode(req.postalCode());
        if (req.country() != null) p.setCountry(req.country());
        p.setSurface(req.surface());
        p.setRooms(req.rooms());
        p.setConstructionYear(req.constructionYear());
        p.setHeatingType(req.heatingType());
        p.setHasCellar(req.hasCellar());
        p.setHasParking(req.hasParking());
        p.setFloor(req.floor());
        p.setTotalFloors(req.totalFloors());
        p.setCopropriete(req.isCopropriete());
        p.setLotNumber(req.lotNumber());
        p.setNotes(req.notes());
    }

    private Property getProperty(UUID id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
    }

    PropertyDto toDto(Property p) {
        return new PropertyDto(p.getId(),
                p.getCustomer() != null ? p.getCustomer().getId() : null,
                p.getType(), p.getAddressLine1(), p.getAddressLine2(), p.getCity(),
                p.getPostalCode(), p.getCountry(), p.getSurface(), p.getRooms(),
                p.getConstructionYear(), p.getHeatingType(), p.isHasCellar(), p.isHasParking(),
                p.getFloor(), p.getTotalFloors(), p.isCopropriete(), p.getLotNumber(),
                p.getNotes(), p.getCreatedAt(), p.getUpdatedAt());
    }
}
