package fr.qualitydiag.api.cms;

import fr.qualitydiag.api.cms.dto.*;
import fr.qualitydiag.api.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cms")
@Tag(name = "CMS (Public)")
public class CmsController {

    private final CmsService cmsService;

    public CmsController(CmsService cmsService) {
        this.cmsService = cmsService;
    }

    @GetMapping("/pages/{slug}")
    @Operation(summary = "Get published CMS page by slug")
    public ResponseEntity<ApiResponse<CmsPageDto>> getPage(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.getPageBySlug(slug)));
    }

    @GetMapping("/cities")
    @Operation(summary = "Get active cities")
    public ResponseEntity<ApiResponse<List<CityDto>>> getCities() {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.getCities()));
    }

    @GetMapping("/faqs")
    @Operation(summary = "Get published FAQs")
    public ResponseEntity<ApiResponse<List<FaqDto>>> getFaqs() {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.getFaqs()));
    }

    @GetMapping("/testimonials")
    @Operation(summary = "Get published testimonials")
    public ResponseEntity<ApiResponse<List<TestimonialDto>>> getTestimonials() {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.getTestimonials()));
    }

    @GetMapping("/articles")
    @Operation(summary = "List published articles (most recent first, no content)")
    public ResponseEntity<ApiResponse<List<ArticleDto>>> listArticles() {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.listPublishedArticles()));
    }

    @GetMapping("/articles/{slug}")
    @Operation(summary = "Get published article by slug")
    public ResponseEntity<ApiResponse<ArticleDto>> getArticle(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok(cmsService.getArticleBySlug(slug)));
    }
}
