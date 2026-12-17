package fr.qualitydiag.api.quote;

import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.customer.Customer;
import fr.qualitydiag.api.customer.CustomerRepository;
import fr.qualitydiag.api.property.Property;
import fr.qualitydiag.api.property.PropertyRepository;
import fr.qualitydiag.api.quote.dto.CreateQuoteRequest;
import fr.qualitydiag.api.quote.dto.QuoteDto;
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
public class QuoteService {

    private final QuoteRepository quoteRepository;
    private final CustomerRepository customerRepository;
    private final PropertyRepository propertyRepository;

    public QuoteService(QuoteRepository quoteRepository,
                        CustomerRepository customerRepository,
                        PropertyRepository propertyRepository) {
        this.quoteRepository = quoteRepository;
        this.customerRepository = customerRepository;
        this.propertyRepository = propertyRepository;
    }

    public PageResponse<QuoteDto> findAll(Pageable pageable) {
        return PageResponse.from(quoteRepository.findAll(pageable).map(this::toDto));
    }

    @Transactional
    public QuoteDto create(CreateQuoteRequest req) {
        Customer customer = customerRepository.findById(req.customerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer", req.customerId()));

        Quote q = new Quote();
        q.setNumber(generateNumber());
        q.setCustomer(customer);

        if (req.propertyId() != null) {
            propertyRepository.findById(req.propertyId()).ifPresent(q::setProperty);
        }

        q.setNotes(req.notes());
        q.setInternalNotes(req.internalNotes());
        q.setValidUntil(req.validUntil());
        if (req.discountPercent() != null) q.setDiscountPercent(req.discountPercent());

        List<QuoteLine> lines = buildLines(q, req.lines());
        q.setLines(lines);
        recalculate(q);

        return toDto(quoteRepository.save(q));
    }

    public QuoteDto findById(UUID id) {
        return toDto(getQuote(id));
    }

    @Transactional
    public QuoteDto update(UUID id, CreateQuoteRequest req) {
        Quote q = getQuote(id);
        q.getLines().clear();
        if (req.lines() != null) {
            q.getLines().addAll(buildLines(q, req.lines()));
        }
        q.setNotes(req.notes());
        q.setInternalNotes(req.internalNotes());
        q.setValidUntil(req.validUntil());
        if (req.discountPercent() != null) q.setDiscountPercent(req.discountPercent());
        recalculate(q);
        return toDto(quoteRepository.save(q));
    }

    @Transactional
    public void delete(UUID id) {
        Quote q = getQuote(id);
        q.setDeletedAt(OffsetDateTime.now());
        quoteRepository.save(q);
    }

    @Transactional
    public QuoteDto send(UUID id) {
        Quote q = getQuote(id);
        q.setStatus(QuoteStatus.SENT);
        q.setSentAt(OffsetDateTime.now());
        return toDto(quoteRepository.save(q));
    }

    @Transactional
    public QuoteDto accept(UUID id) {
        Quote q = getQuote(id);
        q.setStatus(QuoteStatus.ACCEPTED);
        q.setAcceptedAt(OffsetDateTime.now());
        return toDto(quoteRepository.save(q));
    }

    @Transactional
    public QuoteDto refuse(UUID id) {
        Quote q = getQuote(id);
        q.setStatus(QuoteStatus.REFUSED);
        return toDto(quoteRepository.save(q));
    }

    @Transactional
    public QuoteDto convert(UUID id) {
        Quote q = getQuote(id);
        q.setStatus(QuoteStatus.CONVERTED);
        q.setConvertedAt(OffsetDateTime.now());
        return toDto(quoteRepository.save(q));
    }

    private Quote getQuote(UUID id) {
        return quoteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quote", id));
    }

    private String generateNumber() {
        String prefix = "DEV";
        String date = DateTimeFormatter.ofPattern("yyyyMM").format(java.time.LocalDate.now());
        return prefix + "-" + date + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private List<QuoteLine> buildLines(Quote q, List<CreateQuoteRequest.LineRequest> lineReqs) {
        List<QuoteLine> lines = new ArrayList<>();
        if (lineReqs == null) return lines;
        int order = 0;
        for (CreateQuoteRequest.LineRequest lr : lineReqs) {
            QuoteLine ql = new QuoteLine();
            ql.setQuote(q);
            ql.setDiagnosticTypeId(lr.diagnosticTypeId());
            ql.setDescription(lr.description());
            ql.setQuantity(lr.quantity());
            ql.setUnitPrice(lr.unitPrice());
            BigDecimal vatRate = lr.vatRate() != null ? lr.vatRate() : new BigDecimal("20.00");
            ql.setVatRate(vatRate);
            BigDecimal lineTotal = lr.unitPrice().multiply(BigDecimal.valueOf(lr.quantity()));
            ql.setTotal(lineTotal.setScale(2, RoundingMode.HALF_UP));
            ql.setSortOrder(lr.sortOrder() > 0 ? lr.sortOrder() : order++);
            lines.add(ql);
        }
        return lines;
    }

    private void recalculate(Quote q) {
        BigDecimal subtotal = q.getLines().stream()
                .map(QuoteLine::getTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        q.setSubtotal(subtotal);

        BigDecimal discountAmt = subtotal.multiply(q.getDiscountPercent()).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        q.setDiscountAmount(discountAmt);

        BigDecimal afterDiscount = subtotal.subtract(discountAmt);
        BigDecimal vatAmount = afterDiscount.multiply(new BigDecimal("0.20")).setScale(2, RoundingMode.HALF_UP);
        q.setVatAmount(vatAmount);
        q.setTotal(afterDiscount.add(vatAmount));
    }

    QuoteDto toDto(Quote q) {
        List<QuoteDto.QuoteLineDto> lineDtos = q.getLines().stream().map(ql ->
                new QuoteDto.QuoteLineDto(ql.getId(), ql.getDiagnosticTypeId(), ql.getDescription(),
                        ql.getQuantity(), ql.getUnitPrice(), ql.getVatRate(), ql.getTotal(), ql.getSortOrder())
        ).toList();

        String customerName = null;
        String customerEmail = null;
        if (q.getCustomer() != null) {
            customerName = q.getCustomer().getFirstName() + " " + q.getCustomer().getLastName();
            customerEmail = q.getCustomer().getEmail();
        }

        return new QuoteDto(q.getId(), q.getNumber(),
                q.getCustomer() != null ? q.getCustomer().getId() : null,
                customerName,
                customerEmail,
                q.getProperty() != null ? q.getProperty().getId() : null,
                q.getStatus(), q.getSubtotal(), q.getDiscountPercent(), q.getDiscountAmount(),
                q.getVatAmount(), q.getTotal(), q.getNotes(), q.getValidUntil(),
                q.getSentAt(), q.getAcceptedAt(), q.getVersion(), lineDtos,
                q.getCreatedAt(), q.getUpdatedAt());
    }
}
