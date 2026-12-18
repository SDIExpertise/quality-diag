package fr.qualitydiag.api.catalogue;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class PackDiagnosticTypeId implements Serializable {

    @Column(name = "pack_id", nullable = false)
    private UUID packId;

    @Column(name = "diagnostic_type_id", nullable = false)
    private UUID diagnosticTypeId;

    public PackDiagnosticTypeId() {}

    public PackDiagnosticTypeId(UUID packId, UUID diagnosticTypeId) {
        this.packId = packId;
        this.diagnosticTypeId = diagnosticTypeId;
    }

    public UUID getPackId() { return packId; }
    public void setPackId(UUID packId) { this.packId = packId; }
    public UUID getDiagnosticTypeId() { return diagnosticTypeId; }
    public void setDiagnosticTypeId(UUID diagnosticTypeId) { this.diagnosticTypeId = diagnosticTypeId; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        PackDiagnosticTypeId that = (PackDiagnosticTypeId) o;
        return Objects.equals(packId, that.packId) &&
               Objects.equals(diagnosticTypeId, that.diagnosticTypeId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(packId, diagnosticTypeId);
    }
}
