package fr.qualitydiag.api.catalogue;

import jakarta.persistence.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "diagnostic_area_prices")
public class DiagnosticAreaPrice {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "diagnostic_type_id", nullable = false)
    private UUID diagnosticTypeId;

    @Column(name = "area_id", nullable = false)
    private UUID areaId;

    @Column(name = "price_cents", nullable = false)
    private int priceCents;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public UUID getDiagnosticTypeId() { return diagnosticTypeId; }
    public void setDiagnosticTypeId(UUID diagnosticTypeId) { this.diagnosticTypeId = diagnosticTypeId; }
    public UUID getAreaId() { return areaId; }
    public void setAreaId(UUID areaId) { this.areaId = areaId; }
    public int getPriceCents() { return priceCents; }
    public void setPriceCents(int priceCents) { this.priceCents = priceCents; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
