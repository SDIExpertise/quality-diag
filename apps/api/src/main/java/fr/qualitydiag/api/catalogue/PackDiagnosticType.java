package fr.qualitydiag.api.catalogue;

import jakarta.persistence.*;

@Entity
@Table(name = "pack_diagnostic_types")
public class PackDiagnosticType {

    @EmbeddedId
    private PackDiagnosticTypeId id;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;

    public PackDiagnosticType() {}

    public PackDiagnosticType(PackDiagnosticTypeId id, int sortOrder) {
        this.id = id;
        this.sortOrder = sortOrder;
    }

    public PackDiagnosticTypeId getId() { return id; }
    public void setId(PackDiagnosticTypeId id) { this.id = id; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
}
