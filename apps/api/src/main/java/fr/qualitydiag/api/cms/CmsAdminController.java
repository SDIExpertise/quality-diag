package fr.qualitydiag.api.cms;

import fr.qualitydiag.api.cms.dto.CityDto;
import fr.qualitydiag.api.cms.dto.CmsPageDto;
import fr.qualitydiag.api.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/cms/admin")
@Tag(name = "CMS (Admin)")
@PreAuthorize("isAuthenticated()")
public class CmsAdminController {

    private final CmsService cmsService;

    public CmsAdminController(CmsService cmsService) {
        this.cmsService = cmsService;
    }

    @PostMapping("/pages")
    @Operation(summary = "Create a CMS page")
    public ResponseEntity<ApiResponse<CmsPageDto>> createPage(@RequestBody CmsPageDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(cmsService.createPage(req)));
    }

    @PutMapping("/pages/{id}")
    @Operation(summary = "Update a CMS page")
    public ResponseEntity<ApiResponse<CmsPageDto>> updatePage(@PathVariable UUID id,
                                                               @RequestBody CmsPageDto req) {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.updatePage(id, req)));
    }

    @PostMapping("/cities")
    @Operation(summary = "Create a city")
    public ResponseEntity<ApiResponse<CityDto>> createCity(@RequestBody CityDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(cmsService.createCity(req)));
    }
}
