package fr.qualitydiag.api.booking;

import fr.qualitydiag.api.quotesession.QuoteSession;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UuidGenerator;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "reference", nullable = false, unique = true, length = 20)
    private String reference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quote_session_id")
    private QuoteSession quoteSession;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "diagnostician_id")
    private Diagnostician diagnostician;

    @Column(name = "slot_date", nullable = false)
    private LocalDate slotDate;

    @Column(name = "slot_start", nullable = false)
    private LocalTime slotStart;

    @Column(name = "slot_end", nullable = false)
    private LocalTime slotEnd;

    @Column(name = "status", nullable = false, length = 20)
    private String status = "CONFIRMED";

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "snapshot_diagnostics", columnDefinition = "jsonb")
    private Map<String, Object> snapshotDiagnostics;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "snapshot_customer", columnDefinition = "jsonb")
    private Map<String, Object> snapshotCustomer;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "snapshot_property", columnDefinition = "jsonb")
    private Map<String, Object> snapshotProperty;

    @Column(name = "total_eur_cents")
    private Integer totalEurCents;

    @Column(name = "confirmed_at")
    private OffsetDateTime confirmedAt;

    @Column(name = "internal_notes", columnDefinition = "TEXT")
    private String internalNotes;

    @Column(name = "assigned_diagnostician_id")
    private UUID assignedDiagnosticianId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }

    public QuoteSession getQuoteSession() { return quoteSession; }
    public void setQuoteSession(QuoteSession quoteSession) { this.quoteSession = quoteSession; }

    public Diagnostician getDiagnostician() { return diagnostician; }
    public void setDiagnostician(Diagnostician diagnostician) { this.diagnostician = diagnostician; }

    public LocalDate getSlotDate() { return slotDate; }
    public void setSlotDate(LocalDate slotDate) { this.slotDate = slotDate; }

    public LocalTime getSlotStart() { return slotStart; }
    public void setSlotStart(LocalTime slotStart) { this.slotStart = slotStart; }

    public LocalTime getSlotEnd() { return slotEnd; }
    public void setSlotEnd(LocalTime slotEnd) { this.slotEnd = slotEnd; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Map<String, Object> getSnapshotDiagnostics() { return snapshotDiagnostics; }
    public void setSnapshotDiagnostics(Map<String, Object> snapshotDiagnostics) { this.snapshotDiagnostics = snapshotDiagnostics; }

    public Map<String, Object> getSnapshotCustomer() { return snapshotCustomer; }
    public void setSnapshotCustomer(Map<String, Object> snapshotCustomer) { this.snapshotCustomer = snapshotCustomer; }

    public Map<String, Object> getSnapshotProperty() { return snapshotProperty; }
    public void setSnapshotProperty(Map<String, Object> snapshotProperty) { this.snapshotProperty = snapshotProperty; }

    public Integer getTotalEurCents() { return totalEurCents; }
    public void setTotalEurCents(Integer totalEurCents) { this.totalEurCents = totalEurCents; }

    public OffsetDateTime getConfirmedAt() { return confirmedAt; }
    public void setConfirmedAt(OffsetDateTime confirmedAt) { this.confirmedAt = confirmedAt; }

    public String getInternalNotes() { return internalNotes; }
    public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }

    public UUID getAssignedDiagnosticianId() { return assignedDiagnosticianId; }
    public void setAssignedDiagnosticianId(UUID assignedDiagnosticianId) { this.assignedDiagnosticianId = assignedDiagnosticianId; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
