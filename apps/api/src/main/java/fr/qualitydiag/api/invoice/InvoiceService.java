package fr.qualitydiag.api.invoice;

import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.customer.CustomerRepository;
import fr.qualitydiag.api.invoice.dto.CreateInvoiceRequest;
import fr.qualitydiag.api.invoice.dto.InvoiceDto;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final CustomerRepository customerRepository;

    public InvoiceService(InvoiceRepository invoiceRepository, CustomerRepository customerRepository) {
        this.invoiceRepository = invoiceRepository;
        this.customerRepository = customerRepository;
    }

    public PageResponse<InvoiceDto> findAll(Pageable pageable) {
        return PageResponse.from(invoiceRepository.findAll(pageable).map(this::toDto));
    }

    @Transactional
    public InvoiceDto create(CreateInvoiceRequest req) {
        Invoice inv = new Invoice();
        inv.setNumber(generateNumber());
        customerRepository.findById(req.customerId()).ifPresent(inv::setCustomer);
        inv.setInterventionId(req.interventionId());
        inv.setQuoteId(req.quoteId());
        inv.setDueDate(req.dueDate());
        inv.setNotes(req.notes());

        if (req.lines() != null) {
            int order = 0;
            for (CreateInvoiceRequest.LineRequest lr : req.lines()) {
                InvoiceLine il = new InvoiceLine();
                il.setInvoice(inv);
                il.setDescription(lr.description());
                il.setQuantity(lr.quantity());
                il.setUnitPrice(lr.unitPrice());
                BigDecimal vatRate = lr.vatRate() != null ? lr.vatRate() : new BigDecimal("20.00");
                il.setVatRate(vatRate);
                BigDecimal lineTotal = lr.unitPrice().multiply(BigDecimal.valueOf(lr.quantity())).setScale(2, RoundingMode.HALF_UP);
                il.setTotal(lineTotal);
                il.setSortOrder(order++);
                inv.getLines().add(il);
            }
        }

        recalculate(inv);
        return toDto(invoiceRepository.save(inv));
    }

    public InvoiceDto findById(UUID id) {
        return toDto(getInvoice(id));
    }

    @Transactional
    public InvoiceDto update(UUID id, CreateInvoiceRequest req) {
        Invoice inv = getInvoice(id);
        inv.getLines().clear();
        inv.setDueDate(req.dueDate());
        inv.setNotes(req.notes());
        if (req.lines() != null) {
            int order = 0;
            for (CreateInvoiceRequest.LineRequest lr : req.lines()) {
                InvoiceLine il = new InvoiceLine();
                il.setInvoice(inv);
                il.setDescription(lr.description());
                il.setQuantity(lr.quantity());
                il.setUnitPrice(lr.unitPrice());
                il.setVatRate(lr.vatRate() != null ? lr.vatRate() : new BigDecimal("20.00"));
                il.setTotal(lr.unitPrice().multiply(BigDecimal.valueOf(lr.quantity())).setScale(2, RoundingMode.HALF_UP));
                il.setSortOrder(order++);
                inv.getLines().add(il);
            }
        }
        recalculate(inv);
        return toDto(invoiceRepository.save(inv));
    }

    @Transactional
    public InvoiceDto send(UUID id) {
        Invoice inv = getInvoice(id);
        inv.setStatus(InvoiceStatus.SENT);
        inv.setSentAt(OffsetDateTime.now());
        return toDto(invoiceRepository.save(inv));
    }

    @Transactional
    public InvoiceDto addPayment(UUID id, AddPaymentRequest req) {
        Invoice inv = getInvoice(id);
        Payment p = new Payment();
        p.setInvoice(inv);
        p.setAmount(req.amount());
        p.setMethod(req.method());
        p.setReference(req.reference());
        p.setPaidAt(req.paidAt() != null ? req.paidAt() : OffsetDateTime.now());
        p.setNotes(req.notes());
        inv.getPayments().add(p);

        BigDecimal totalPaid = inv.getPayments().stream().map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        inv.setPaidAmount(totalPaid);
        if (totalPaid.compareTo(inv.getTotal()) >= 0) {
            inv.setStatus(InvoiceStatus.PAID);
            inv.setPaidAt(OffsetDateTime.now());
        } else {
            inv.setStatus(InvoiceStatus.PARTIAL);
        }
        return toDto(invoiceRepository.save(inv));
    }

    private Invoice getInvoice(UUID id) {
        return invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", id));
    }

    private String generateNumber() {
        String prefix = "FAC";
        String date = DateTimeFormatter.ofPattern("yyyyMM").format(java.time.LocalDate.now());
        return prefix + "-" + date + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private void recalculate(Invoice inv) {
        BigDecimal subtotal = inv.getLines().stream().map(InvoiceLine::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        inv.setSubtotal(subtotal);
        BigDecimal vatAmount = subtotal.multiply(new BigDecimal("0.20")).setScale(2, RoundingMode.HALF_UP);
        inv.setVatAmount(vatAmount);
        inv.setTotal(subtotal.add(vatAmount));
    }

    InvoiceDto toDto(Invoice inv) {
        List<InvoiceDto.LineDto> lines = inv.getLines().stream()
                .map(l -> new InvoiceDto.LineDto(l.getId(), l.getDescription(), l.getQuantity(), l.getUnitPrice(), l.getVatRate(), l.getTotal()))
                .toList();
        List<InvoiceDto.PaymentDto> payments = inv.getPayments().stream()
                .map(p -> new InvoiceDto.PaymentDto(p.getId(), p.getAmount(), p.getMethod(), p.getReference(), p.getPaidAt()))
                .toList();

        String customerName = null;
        String customerEmail = null;
        if (inv.getCustomer() != null) {
            customerName = inv.getCustomer().getFirstName() + " " + inv.getCustomer().getLastName();
            customerEmail = inv.getCustomer().getEmail();
        }

        return new InvoiceDto(inv.getId(), inv.getNumber(),
                inv.getCustomer() != null ? inv.getCustomer().getId() : null,
                customerName,
                customerEmail,
                inv.getInterventionId(), inv.getQuoteId(), inv.getStatus(),
                inv.getSubtotal(), inv.getVatAmount(), inv.getTotal(), inv.getPaidAmount(),
                inv.getDueDate(), inv.getSentAt(), inv.getPaidAt(), inv.getNotes(),
                lines, payments, inv.getCreatedAt(), inv.getUpdatedAt());
    }

    public record AddPaymentRequest(
            BigDecimal amount,
            PaymentMethod method,
            String reference,
            OffsetDateTime paidAt,
            String notes
    ) {}
}
