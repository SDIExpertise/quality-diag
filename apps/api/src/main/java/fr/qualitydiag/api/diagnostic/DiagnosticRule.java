package fr.qualitydiag.api.diagnostic;

import jakarta.persistence.*;
import org.hibernate.annotations.UuidGenerator;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "diagnostic_rules")
public class DiagnosticRule {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Column(name = "project_type", length = 50)
    private String projectType;

    @Column(name = "property_type", length = 50)
    private String propertyType;

    @Column(name = "construction_year_before")
    private Integer constructionYearBefore;

    @Column(name = "construction_year_after")
    private Integer constructionYearAfter;

    @Column(name = "min_surface", precision = 8, scale = 2)
    private BigDecimal minSurface;

    @Column(name = "max_surface", precision = 8, scale = 2)
    private BigDecimal maxSurface;

    @Column(name = "department_code", length = 5)
    private String departmentCode;

    @Column(name = "is_mandatory", nullable = false)
    private boolean isMandatory = true;

    @Column(name = "notes")
    private String notes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "diagnostic_type_id", nullable = false)
    private DiagnosticType diagnosticType;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
        updatedAt = OffsetDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getProjectType() { return projectType; }
    public void setProjectType(String projectType) { this.projectType = projectType; }
    public String getPropertyType() { return propertyType; }
    public void setPropertyType(String propertyType) { this.propertyType = propertyType; }
    public Integer getConstructionYearBefore() { return constructionYearBefore; }
    public void setConstructionYearBefore(Integer constructionYearBefore) { this.constructionYearBefore = constructionYearBefore; }
    public Integer getConstructionYearAfter() { return constructionYearAfter; }
    public void setConstructionYearAfter(Integer constructionYearAfter) { this.constructionYearAfter = constructionYearAfter; }
    public BigDecimal getMinSurface() { return minSurface; }
    public void setMinSurface(BigDecimal minSurface) { this.minSurface = minSurface; }
    public BigDecimal getMaxSurface() { return maxSurface; }
    public void setMaxSurface(BigDecimal maxSurface) { this.maxSurface = maxSurface; }
    public String getDepartmentCode() { return departmentCode; }
    public void setDepartmentCode(String departmentCode) { this.departmentCode = departmentCode; }
    public boolean isMandatory() { return isMandatory; }
    public void setMandatory(boolean mandatory) { isMandatory = mandatory; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public DiagnosticType getDiagnosticType() { return diagnosticType; }
    public void setDiagnosticType(DiagnosticType diagnosticType) { this.diagnosticType = diagnosticType; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
