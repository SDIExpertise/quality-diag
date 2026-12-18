package fr.qualitydiag.api.qualification;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UuidGenerator;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "diagnostic_rules")
public class DiagnosticRule {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "diagnostic_slug", nullable = false, length = 80)
    private String diagnosticSlug;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "project_types", nullable = false, columnDefinition = "jsonb")
    private List<String> projectTypes = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "property_types", nullable = false, columnDefinition = "jsonb")
    private List<String> propertyTypes = new ArrayList<>();

    @Column(name = "build_year_max")
    private Integer buildYearMax;

    @Column(name = "build_year_min")
    private Integer buildYearMin;

    @Column(name = "rule_status", nullable = false, length = 30)
    private String ruleStatus;

    @Column(name = "explanation", nullable = false, columnDefinition = "TEXT")
    private String explanation = "";

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public String getDiagnosticSlug() { return diagnosticSlug; }
    public void setDiagnosticSlug(String diagnosticSlug) { this.diagnosticSlug = diagnosticSlug; }
    public List<String> getProjectTypes() { return projectTypes; }
    public void setProjectTypes(List<String> projectTypes) { this.projectTypes = projectTypes; }
    public List<String> getPropertyTypes() { return propertyTypes; }
    public void setPropertyTypes(List<String> propertyTypes) { this.propertyTypes = propertyTypes; }
    public Integer getBuildYearMax() { return buildYearMax; }
    public void setBuildYearMax(Integer buildYearMax) { this.buildYearMax = buildYearMax; }
    public Integer getBuildYearMin() { return buildYearMin; }
    public void setBuildYearMin(Integer buildYearMin) { this.buildYearMin = buildYearMin; }
    public String getRuleStatus() { return ruleStatus; }
    public void setRuleStatus(String ruleStatus) { this.ruleStatus = ruleStatus; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
