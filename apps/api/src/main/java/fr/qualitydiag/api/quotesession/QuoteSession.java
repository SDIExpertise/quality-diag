package fr.qualitydiag.api.quotesession;

import fr.qualitydiag.api.geography.Commune;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UuidGenerator;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "quote_sessions")
public class QuoteSession {

    public static final int DEFAULT_TTL_DAYS = 30;

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "public_token_hash", nullable = false, unique = true, length = 64)
    private String publicTokenHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "project_type", nullable = false, length = 20)
    private ProjectType projectType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "commune_id")
    private Commune commune;

    @Column(name = "postal_code", length = 10)
    private String postalCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private QuoteSessionStatus status = QuoteSessionStatus.IN_PROGRESS;

    @Column(name = "current_step", nullable = false, length = 40)
    private String currentStep = "PROPERTY_TYPE";

    @Column(name = "source", length = 50)
    private String source;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "campaign_data", columnDefinition = "jsonb")
    private String campaignData;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "property_details", columnDefinition = "jsonb")
    private Map<String, Object> propertyDetails;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "selected_diag_slugs", columnDefinition = "jsonb")
    private List<String> selectedDiagSlugs;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "estimate_snapshot", columnDefinition = "jsonb")
    private Map<String, Object> estimateSnapshot;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "contact_details", columnDefinition = "jsonb")
    private Map<String, Object> contactDetails;

    @Column(name = "selected_pack_slug", length = 100)
    private String selectedPackSlug;

    @Column(name = "payment_mode", length = 20)
    private String paymentMode = "MANUAL";

    @Column(name = "full_address", columnDefinition = "TEXT")
    private String fullAddress;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @Column(name = "expires_at", nullable = false)
    private OffsetDateTime expiresAt;

    @PrePersist
    protected void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();
        createdAt = now;
        updatedAt = now;
        if (expiresAt == null) expiresAt = now.plusDays(DEFAULT_TTL_DAYS);
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = OffsetDateTime.now();
    }

    public boolean isActive() {
        return status == QuoteSessionStatus.IN_PROGRESS
                && OffsetDateTime.now().isBefore(expiresAt);
    }

    public UUID getId() { return id; }
    public String getPublicTokenHash() { return publicTokenHash; }
    public void setPublicTokenHash(String publicTokenHash) { this.publicTokenHash = publicTokenHash; }
    public ProjectType getProjectType() { return projectType; }
    public void setProjectType(ProjectType projectType) { this.projectType = projectType; }
    public Commune getCommune() { return commune; }
    public void setCommune(Commune commune) { this.commune = commune; }
    public String getPostalCode() { return postalCode; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }
    public QuoteSessionStatus getStatus() { return status; }
    public void setStatus(QuoteSessionStatus status) { this.status = status; }
    public String getCurrentStep() { return currentStep; }
    public void setCurrentStep(String currentStep) { this.currentStep = currentStep; }
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
    public String getCampaignData() { return campaignData; }
    public void setCampaignData(String campaignData) { this.campaignData = campaignData; }
    public Map<String, Object> getPropertyDetails() { return propertyDetails; }
    public void setPropertyDetails(Map<String, Object> propertyDetails) { this.propertyDetails = propertyDetails; }
    public List<String> getSelectedDiagSlugs() { return selectedDiagSlugs; }
    public void setSelectedDiagSlugs(List<String> selectedDiagSlugs) { this.selectedDiagSlugs = selectedDiagSlugs; }
    public Map<String, Object> getEstimateSnapshot() { return estimateSnapshot; }
    public void setEstimateSnapshot(Map<String, Object> estimateSnapshot) { this.estimateSnapshot = estimateSnapshot; }
    public Map<String, Object> getContactDetails() { return contactDetails; }
    public void setContactDetails(Map<String, Object> contactDetails) { this.contactDetails = contactDetails; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public OffsetDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(OffsetDateTime expiresAt) { this.expiresAt = expiresAt; }
    public String getSelectedPackSlug() { return selectedPackSlug; }
    public void setSelectedPackSlug(String selectedPackSlug) { this.selectedPackSlug = selectedPackSlug; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    public String getFullAddress() { return fullAddress; }
    public void setFullAddress(String fullAddress) { this.fullAddress = fullAddress; }
}
