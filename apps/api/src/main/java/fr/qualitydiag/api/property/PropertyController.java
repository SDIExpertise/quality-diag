package fr.qualitydiag.api.property;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.property.dto.CreatePropertyRequest;
import fr.qualitydiag.api.property.dto.PropertyDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/properties")
@Tag(name = "Properties")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @GetMapping
    @Operation(summary = "List properties")
    public ResponseEntity<ApiResponse<PageResponse<PropertyDto>>> list(Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(propertyService.findAll(pageable)));
    }

    @PostMapping
    @Operation(summary = "Create property")
    public ResponseEntity<ApiResponse<PropertyDto>> create(@Valid @RequestBody CreatePropertyRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(propertyService.create(req)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get property by ID")
    public ResponseEntity<ApiResponse<PropertyDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(propertyService.findById(id)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update property")
    public ResponseEntity<ApiResponse<PropertyDto>> update(@PathVariable UUID id,
                                                           @Valid @RequestBody CreatePropertyRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(propertyService.update(id, req)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete property")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        propertyService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Property deleted"));
    }

    @GetMapping("/customer/{customerId}")
    @Operation(summary = "Get properties by customer")
    public ResponseEntity<ApiResponse<List<PropertyDto>>> byCustomer(@PathVariable UUID customerId) {
        return ResponseEntity.ok(ApiResponse.ok(propertyService.findByCustomer(customerId)));
    }
}
