package fr.qualitydiag.api.customer;

import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.customer.dto.CreateCustomerRequest;
import fr.qualitydiag.api.customer.dto.CustomerDto;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public PageResponse<CustomerDto> findAll(Pageable pageable) {
        return PageResponse.from(customerRepository.findAll(pageable).map(this::toDto));
    }

    @Transactional
    public CustomerDto create(CreateCustomerRequest req) {
        Customer c = new Customer();
        applyRequest(c, req);
        return toDto(customerRepository.save(c));
    }

    public CustomerDto findById(UUID id) {
        return toDto(getCustomer(id));
    }

    @Transactional
    public CustomerDto update(UUID id, CreateCustomerRequest req) {
        Customer c = getCustomer(id);
        applyRequest(c, req);
        return toDto(customerRepository.save(c));
    }

    @Transactional
    public void delete(UUID id) {
        Customer c = getCustomer(id);
        c.setDeletedAt(OffsetDateTime.now());
        customerRepository.save(c);
    }

    private void applyRequest(Customer c, CreateCustomerRequest req) {
        if (req.type() != null) c.setType(req.type());
        c.setFirstName(req.firstName());
        c.setLastName(req.lastName());
        c.setCompany(req.company());
        c.setSiret(req.siret());
        c.setEmail(req.email());
        c.setPhone(req.phone());
        c.setAddressLine1(req.addressLine1());
        c.setAddressLine2(req.addressLine2());
        c.setCity(req.city());
        c.setPostalCode(req.postalCode());
        if (req.country() != null) c.setCountry(req.country());
        c.setProspectId(req.prospectId());
        c.setNotes(req.notes());
    }

    private Customer getCustomer(UUID id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", id));
    }

    CustomerDto toDto(Customer c) {
        return new CustomerDto(c.getId(), c.getType(), c.getFirstName(), c.getLastName(),
                c.getCompany(), c.getSiret(), c.getEmail(), c.getPhone(),
                c.getAddressLine1(), c.getAddressLine2(), c.getCity(), c.getPostalCode(),
                c.getCountry(), c.getProspectId(), c.getNotes(), c.getCreatedAt(), c.getUpdatedAt());
    }
}
