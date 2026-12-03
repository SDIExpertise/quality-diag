package fr.qualitydiag.api.cms;

import fr.qualitydiag.api.cms.dto.*;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class CmsService {

    private final CmsPageRepository cmsPageRepository;
    private final CityRepository cityRepository;
    private final FaqRepository faqRepository;
    private final TestimonialRepository testimonialRepository;
    private final ArticleRepository articleRepository;

    public CmsService(CmsPageRepository cmsPageRepository,
                      CityRepository cityRepository,
                      FaqRepository faqRepository,
                      TestimonialRepository testimonialRepository,
                      ArticleRepository articleRepository) {
        this.cmsPageRepository = cmsPageRepository;
        this.cityRepository = cityRepository;
        this.faqRepository = faqRepository;
        this.testimonialRepository = testimonialRepository;
        this.articleRepository = articleRepository;
    }

    public CmsPageDto getPageBySlug(String slug) {
        CmsPage page = cmsPageRepository.findBySlugAndStatus(slug, PageStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("CmsPage", slug));
        return toPageDto(page);
    }

    public List<CityDto> getCities() {
        return cityRepository.findByIsActiveTrueOrderBySortOrder().stream().map(this::toCityDto).toList();
    }

    public List<FaqDto> getFaqs() {
        return faqRepository.findByIsPublishedTrueOrderBySortOrder().stream().map(this::toFaqDto).toList();
    }

    public List<TestimonialDto> getTestimonials() {
        return testimonialRepository.findByIsPublishedTrueOrderBySortOrder().stream().map(this::toTestimonialDto).toList();
    }

    public ArticleDto getArticleBySlug(String slug) {
        Article article = articleRepository.findBySlugAndStatus(slug, PageStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Article", slug));
        return toArticleDto(article);
    }

    // Admin methods
    @Transactional
    public CmsPageDto createPage(CmsPageDto req) {
        CmsPage page = new CmsPage();
        page.setSlug(req.slug());
        page.setTitle(req.title());
        page.setContent(req.content());
        page.setExcerpt(req.excerpt());
        if (req.status() != null) page.setStatus(req.status());
        if (req.pageType() != null) page.setPageType(req.pageType());
        page.setDiagnosticTypeId(req.diagnosticTypeId());
        page.setCityId(req.cityId());
        return toPageDto(cmsPageRepository.save(page));
    }

    @Transactional
    public CmsPageDto updatePage(UUID id, CmsPageDto req) {
        CmsPage page = cmsPageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CmsPage", id));
        if (req.slug() != null) page.setSlug(req.slug());
        if (req.title() != null) page.setTitle(req.title());
        if (req.content() != null) page.setContent(req.content());
        if (req.excerpt() != null) page.setExcerpt(req.excerpt());
        if (req.status() != null) {
            page.setStatus(req.status());
            if (req.status() == PageStatus.PUBLISHED && page.getPublishedAt() == null) {
                page.setPublishedAt(OffsetDateTime.now());
            }
        }
        return toPageDto(cmsPageRepository.save(page));
    }

    @Transactional
    public CityDto createCity(CityDto req) {
        City city = new City();
        city.setSlug(req.slug());
        city.setName(req.name());
        city.setPostalCode(req.postalCode());
        city.setDepartment(req.department());
        city.setLat(req.lat());
        city.setLng(req.lng());
        city.setActive(req.isActive());
        city.setSortOrder(req.sortOrder());
        return toCityDto(cityRepository.save(city));
    }

    private CmsPageDto toPageDto(CmsPage p) {
        return new CmsPageDto(p.getId(), p.getSlug(), p.getTitle(), p.getContent(), p.getExcerpt(),
                p.getStatus(), p.getPageType(), p.getDiagnosticTypeId(), p.getCityId(),
                p.getPublishedAt(), p.getCreatedAt(), p.getUpdatedAt());
    }

    private CityDto toCityDto(City c) {
        return new CityDto(c.getId(), c.getSlug(), c.getName(), c.getPostalCode(),
                c.getDepartment(), c.getLat(), c.getLng(), c.isActive(), c.getSortOrder());
    }

    private FaqDto toFaqDto(Faq f) {
        return new FaqDto(f.getId(), f.getQuestion(), f.getAnswer(), f.getCategory(),
                f.getDiagnosticTypeId(), f.isPublished(), f.getSortOrder());
    }

    private TestimonialDto toTestimonialDto(Testimonial t) {
        return new TestimonialDto(t.getId(), t.getAuthorName(), t.getAuthorRole(), t.getContent(),
                t.getRating(), t.getSource(), t.isPublished(), t.getSortOrder());
    }

    private ArticleDto toArticleDto(Article a) {
        return new ArticleDto(a.getId(), a.getSlug(), a.getTitle(), a.getContent(), a.getExcerpt(),
                a.getCoverImageUrl(), a.getStatus(), a.getPublishedAt(), a.getCreatedAt(), a.getUpdatedAt());
    }
}
