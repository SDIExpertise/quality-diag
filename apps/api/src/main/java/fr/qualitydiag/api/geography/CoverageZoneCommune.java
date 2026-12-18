package fr.qualitydiag.api.geography;

import jakarta.persistence.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "coverage_zone_communes",
       uniqueConstraints = @UniqueConstraint(columnNames = {"coverage_zone_id", "commune_id"}))
public class CoverageZoneCommune {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "coverage_zone_id", nullable = false)
    private CoverageZone coverageZone;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "commune_id", nullable = false)
    private Commune commune;

    @Column(name = "is_covered", nullable = false)
    private boolean isCovered = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public CoverageZone getCoverageZone() { return coverageZone; }
    public void setCoverageZone(CoverageZone coverageZone) { this.coverageZone = coverageZone; }
    public Commune getCommune() { return commune; }
    public void setCommune(Commune commune) { this.commune = commune; }
    public boolean isCovered() { return isCovered; }
    public void setCovered(boolean covered) { isCovered = covered; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
