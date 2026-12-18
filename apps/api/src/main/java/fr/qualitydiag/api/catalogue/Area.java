package fr.qualitydiag.api.catalogue;

import jakarta.persistence.*;
import org.hibernate.annotations.UuidGenerator;

import java.util.UUID;

@Entity
@Table(name = "areas")
public class Area {

    @Id
    @GeneratedValue
    @UuidGenerator
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "code", unique = true, nullable = false, length = 5)
    private String code;

    @Column(name = "label", nullable = false, length = 60)
    private String label;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_category_id", nullable = false)
    private PropertyCategory propertyCategory;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;

    public UUID getId() { return id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public PropertyCategory getPropertyCategory() { return propertyCategory; }
    public void setPropertyCategory(PropertyCategory propertyCategory) { this.propertyCategory = propertyCategory; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
}
