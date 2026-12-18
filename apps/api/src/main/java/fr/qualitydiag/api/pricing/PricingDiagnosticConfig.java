package fr.qualitydiag.api.pricing;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UuidGenerator;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "pricing_diagnostic_configs")
public class PricingDiagnosticConfig {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(name = "diagnostic_slug", nullable = false, unique = true, length = 80)
    private String diagnosticSlug;

    /** Prix de base en centimes d'euros */
    @Column(name = "base_price_eur_cents", nullable = false)
    private int basePriceEurCents;

    /**
     * Tranches surface pour SURFACE_TIERS.
     * Format : [{maxSqm: 50, priceEurCents: 9000}, {maxSqm: 100, priceEurCents: 11000}, ...]
     * La dernière tranche sans maxSqm sert de catch-all.
     */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "surface_tiers", columnDefinition = "jsonb")
    private List<Map<String, Object>> surfaceTiers;

    @Column(name = "pricing_method", nullable = false, length = 30)
    private String pricingMethod = "FIXED";

    @Column(name = "min_price_eur_cents", nullable = false)
    private int minPriceEurCents = 0;

    @Column(name = "is_estimate", nullable = false)
    private boolean isEstimate = true;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    protected void onCreate() { createdAt = updatedAt = OffsetDateTime.now(); }

    @PreUpdate
    protected void onUpdate() { updatedAt = OffsetDateTime.now(); }

    public UUID getId() { return id; }
    public String getDiagnosticSlug() { return diagnosticSlug; }
    public void setDiagnosticSlug(String diagnosticSlug) { this.diagnosticSlug = diagnosticSlug; }
    public int getBasePriceEurCents() { return basePriceEurCents; }
    public void setBasePriceEurCents(int basePriceEurCents) { this.basePriceEurCents = basePriceEurCents; }
    public List<Map<String, Object>> getSurfaceTiers() { return surfaceTiers; }
    public void setSurfaceTiers(List<Map<String, Object>> surfaceTiers) { this.surfaceTiers = surfaceTiers; }
    public String getPricingMethod() { return pricingMethod; }
    public void setPricingMethod(String pricingMethod) { this.pricingMethod = pricingMethod; }
    public int getMinPriceEurCents() { return minPriceEurCents; }
    public void setMinPriceEurCents(int minPriceEurCents) { this.minPriceEurCents = minPriceEurCents; }
    public boolean isEstimate() { return isEstimate; }
    public void setEstimate(boolean estimate) { isEstimate = estimate; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
