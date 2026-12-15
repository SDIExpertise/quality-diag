package fr.qualitydiag.api.dossier;

import jakarta.persistence.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "dossier_access_tokens")
public class DossierAccessToken {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "token", updatable = false, nullable = false, unique = true)
    private UUID token;

    @Column(name = "intervention_id", nullable = false)
    private UUID interventionId;

    @Column(name = "expires_at", nullable = false)
    private OffsetDateTime expiresAt;

    @Column(name = "revoked_at")
    private OffsetDateTime revokedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (token == null) token = UUID.randomUUID();
        createdAt = OffsetDateTime.now();
        if (expiresAt == null) expiresAt = OffsetDateTime.now().plusDays(90);
    }

    public boolean isValid() {
        return revokedAt == null && OffsetDateTime.now().isBefore(expiresAt);
    }

    public UUID getId() { return id; }
    public UUID getToken() { return token; }
    public void setToken(UUID token) { this.token = token; }
    public UUID getInterventionId() { return interventionId; }
    public void setInterventionId(UUID interventionId) { this.interventionId = interventionId; }
    public OffsetDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(OffsetDateTime expiresAt) { this.expiresAt = expiresAt; }
    public OffsetDateTime getRevokedAt() { return revokedAt; }
    public void setRevokedAt(OffsetDateTime revokedAt) { this.revokedAt = revokedAt; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
