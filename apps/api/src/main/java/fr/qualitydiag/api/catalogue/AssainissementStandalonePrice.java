package fr.qualitydiag.api.catalogue;

import jakarta.persistence.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "assainissement_standalone_prices")
public class AssainissementStandalonePrice {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "property_alias", nullable = false, length = 20)
    private String propertyAlias;

    @Column(name = "min_area_sqm", nullable = false)
    private int minAreaSqm;

    @Column(name = "max_area_sqm")
    private Integer maxAreaSqm;

    @Column(name = "price_cents", nullable = false)
    private int priceCents;

    @Column(name = "label", nullable = false, length = 100)
    private String label;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public String getPropertyAlias() { return propertyAlias; }
    public void setPropertyAlias(String propertyAlias) { this.propertyAlias = propertyAlias; }
    public int getMinAreaSqm() { return minAreaSqm; }
    public void setMinAreaSqm(int minAreaSqm) { this.minAreaSqm = minAreaSqm; }
    public Integer getMaxAreaSqm() { return maxAreaSqm; }
    public void setMaxAreaSqm(Integer maxAreaSqm) { this.maxAreaSqm = maxAreaSqm; }
    public int getPriceCents() { return priceCents; }
    public void setPriceCents(int priceCents) { this.priceCents = priceCents; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
