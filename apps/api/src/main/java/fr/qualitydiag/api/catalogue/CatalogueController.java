package fr.qualitydiag.api.catalogue;

import fr.qualitydiag.api.catalogue.dto.*;
import fr.qualitydiag.api.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/catalogue")
@Tag(name = "Catalogue")
public class CatalogueController {

    private final CatalogueService catalogueService;

    public CatalogueController(CatalogueService catalogueService) {
        this.catalogueService = catalogueService;
    }

    // ---- Property Categories ----

    @GetMapping("/property-categories")
    @Operation(summary = "Get all property categories")
    public ResponseEntity<ApiResponse<List<PropertyCategoryDto>>> getPropertyCategories() {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.findAllPropertyCategories()));
    }

    // ---- Areas ----

    @GetMapping("/areas")
    @Operation(summary = "Get all areas")
    public ResponseEntity<ApiResponse<List<AreaDto>>> getAreas() {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.findAllAreas()));
    }

    // ---- Packs ----

    @GetMapping("/packs")
    @Operation(summary = "Get all packs")
    public ResponseEntity<ApiResponse<List<PackDto>>> getPacks() {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.findAllPacks()));
    }

    @PostMapping("/packs")
    @Operation(summary = "Create a pack")
    public ResponseEntity<ApiResponse<PackDto>> createPack(@RequestBody PackDto req) {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.createPack(req)));
    }

    @PutMapping("/packs/{id}")
    @Operation(summary = "Update a pack")
    public ResponseEntity<ApiResponse<PackDto>> updatePack(@PathVariable UUID id,
                                                            @RequestBody PackDto req) {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.updatePack(id, req)));
    }

    @DeleteMapping("/packs/{id}")
    @Operation(summary = "Delete a pack")
    public ResponseEntity<ApiResponse<Void>> deletePack(@PathVariable UUID id) {
        catalogueService.deletePack(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    // ---- Diagnostic Area Prices ----

    @GetMapping("/diagnostic-prices")
    @Operation(summary = "Get all diagnostic area prices")
    public ResponseEntity<ApiResponse<List<DiagnosticAreaPriceDto>>> getDiagnosticPrices() {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.findAllDiagnosticAreaPrices()));
    }

    @PutMapping("/diagnostic-prices/{id}")
    @Operation(summary = "Update a diagnostic area price")
    public ResponseEntity<ApiResponse<DiagnosticAreaPriceDto>> updateDiagnosticPrice(
            @PathVariable UUID id,
            @RequestBody Map<String, Integer> body) {
        return ResponseEntity.ok(ApiResponse.ok(
                catalogueService.updateDiagnosticAreaPrice(id, body.get("priceCents"))));
    }

    // ---- DPE Standalone Prices ----

    @GetMapping("/dpe-prices")
    @Operation(summary = "Get all DPE standalone prices")
    public ResponseEntity<ApiResponse<List<DpeStandalonePriceDto>>> getDpePrices() {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.findAllDpePrices()));
    }

    @PutMapping("/dpe-prices/{id}")
    @Operation(summary = "Update a DPE standalone price")
    public ResponseEntity<ApiResponse<DpeStandalonePriceDto>> updateDpePrice(
            @PathVariable UUID id,
            @RequestBody DpeStandalonePriceDto req) {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.updateDpePrice(id, req)));
    }

    // ---- Assainissement Standalone Prices ----

    @GetMapping("/assainissement-prices")
    @Operation(summary = "Get all assainissement standalone prices")
    public ResponseEntity<ApiResponse<List<AssainissementStandalonePriceDto>>> getAssainissementPrices() {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.findAllAssainissementPrices()));
    }

    @PutMapping("/assainissement-prices/{id}")
    @Operation(summary = "Update an assainissement standalone price")
    public ResponseEntity<ApiResponse<AssainissementStandalonePriceDto>> updateAssainissementPrice(
            @PathVariable UUID id,
            @RequestBody AssainissementStandalonePriceDto req) {
        return ResponseEntity.ok(ApiResponse.ok(catalogueService.updateAssainissementPrice(id, req)));
    }
}
