package fr.qualitydiag.api.intervention;

import fr.qualitydiag.api.diagnostic.DiagnosticType;
import jakarta.persistence.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "intervention_diagnostics")
public class InterventionDiagnostic {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "intervention_id", nullable = false)
    private Intervention intervention;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "diagnostic_type_id", nullable = false)
    private DiagnosticType diagnosticType;

    @Column(name = "status", nullable = false, length = 50)
    private String status = "PENDING";

    @Column(name = "completed_at")
    private OffsetDateTime completedAt;

    @Column(name = "notes")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public Intervention getIntervention() { return intervention; }
    public void setIntervention(Intervention intervention) { this.intervention = intervention; }
    public DiagnosticType getDiagnosticType() { return diagnosticType; }
    public void setDiagnosticType(DiagnosticType diagnosticType) { this.diagnosticType = diagnosticType; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public OffsetDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(OffsetDateTime completedAt) { this.completedAt = completedAt; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
