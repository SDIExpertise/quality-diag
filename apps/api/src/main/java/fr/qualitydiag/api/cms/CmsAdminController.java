package fr.qualitydiag.api.cms;

import fr.qualitydiag.api.cms.dto.*;
import fr.qualitydiag.api.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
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

    // === PAGES ===

    @GetMapping("/pages")
    @Operation(summary = "List all CMS pages")
    public ResponseEntity<ApiResponse<List<CmsPageDto>>> listPages() {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.listPages()));
    }

    @PostMapping("/pages")
    @Operation(summary = "Create a CMS page")
    public ResponseEntity<ApiResponse<CmsPageDto>> createPage(@RequestBody CmsPageDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(cmsService.createPage(req)));
    }

    @PutMapping("/pages/{id}")
    @Operation(summary = "Update a CMS page")
    public ResponseEntity<ApiResponse<CmsPageDto>> updatePage(@PathVariable UUID id, @RequestBody CmsPageDto req) {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.updatePage(id, req)));
    }

    @DeleteMapping("/pages/{id}")
    @Operation(summary = "Delete a CMS page")
    public ResponseEntity<ApiResponse<Void>> deletePage(@PathVariable UUID id) {
        cmsService.deletePage(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    // === ARTICLES ===

    @GetMapping("/articles")
    @Operation(summary = "List all articles")
    public ResponseEntity<ApiResponse<List<ArticleDto>>> listArticles() {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.listArticles()));
    }

    @PostMapping("/articles")
    @Operation(summary = "Create an article")
    public ResponseEntity<ApiResponse<ArticleDto>> createArticle(@RequestBody ArticleDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(cmsService.createArticle(req)));
    }

    @PutMapping("/articles/{id}")
    @Operation(summary = "Update an article")
    public ResponseEntity<ApiResponse<ArticleDto>> updateArticle(@PathVariable UUID id, @RequestBody ArticleDto req) {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.updateArticle(id, req)));
    }

    @DeleteMapping("/articles/{id}")
    @Operation(summary = "Delete an article")
    public ResponseEntity<ApiResponse<Void>> deleteArticle(@PathVariable UUID id) {
        cmsService.deleteArticle(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    // === FAQs ===

    @GetMapping("/faqs")
    @Operation(summary = "List all FAQs")
    public ResponseEntity<ApiResponse<List<FaqDto>>> listFaqs() {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.listAllFaqs()));
    }

    @PostMapping("/faqs")
    @Operation(summary = "Create a FAQ entry")
    public ResponseEntity<ApiResponse<FaqDto>> createFaq(@RequestBody FaqDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(cmsService.createFaq(req)));
    }

    @PutMapping("/faqs/{id}")
    @Operation(summary = "Update a FAQ entry")
    public ResponseEntity<ApiResponse<FaqDto>> updateFaq(@PathVariable UUID id, @RequestBody FaqDto req) {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.updateFaq(id, req)));
    }

    @DeleteMapping("/faqs/{id}")
    @Operation(summary = "Delete a FAQ entry")
    public ResponseEntity<ApiResponse<Void>> deleteFaq(@PathVariable UUID id) {
        cmsService.deleteFaq(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    // === TESTIMONIALS ===

    @GetMapping("/testimonials")
    @Operation(summary = "List all testimonials")
    public ResponseEntity<ApiResponse<List<TestimonialDto>>> listTestimonials() {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.listAllTestimonials()));
    }

    @PostMapping("/testimonials")
    @Operation(summary = "Create a testimonial")
    public ResponseEntity<ApiResponse<TestimonialDto>> createTestimonial(@RequestBody TestimonialDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(cmsService.createTestimonial(req)));
    }

    @PutMapping("/testimonials/{id}")
    @Operation(summary = "Update a testimonial")
    public ResponseEntity<ApiResponse<TestimonialDto>> updateTestimonial(@PathVariable UUID id, @RequestBody TestimonialDto req) {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.updateTestimonial(id, req)));
    }

    @DeleteMapping("/testimonials/{id}")
    @Operation(summary = "Delete a testimonial")
    public ResponseEntity<ApiResponse<Void>> deleteTestimonial(@PathVariable UUID id) {
        cmsService.deleteTestimonial(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    // === CITIES ===

    @GetMapping("/cities")
    @Operation(summary = "List all cities (including inactive)")
    public ResponseEntity<ApiResponse<List<CityDto>>> listCities() {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.listAllCities()));
    }

    @PostMapping("/cities")
    @Operation(summary = "Create a city")
    public ResponseEntity<ApiResponse<CityDto>> createCity(@RequestBody CityDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(cmsService.createCity(req)));
    }

    @PutMapping("/cities/{id}")
    @Operation(summary = "Update a city")
    public ResponseEntity<ApiResponse<CityDto>> updateCity(@PathVariable UUID id, @RequestBody CityDto req) {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.updateCity(id, req)));
    }

    @DeleteMapping("/cities/{id}")
    @Operation(summary = "Delete a city")
    public ResponseEntity<ApiResponse<Void>> deleteCity(@PathVariable UUID id) {
        cmsService.deleteCity(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
