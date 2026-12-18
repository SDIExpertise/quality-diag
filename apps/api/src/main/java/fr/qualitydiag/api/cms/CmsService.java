package fr.qualitydiag.api.cms;

import fr.qualitydiag.api.cms.dto.ArticleDto;
import fr.qualitydiag.api.cms.dto.CityDto;
import fr.qualitydiag.api.cms.dto.CmsPageDto;
import fr.qualitydiag.api.cms.dto.FaqDto;
import fr.qualitydiag.api.cms.dto.TestimonialDto;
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
    private final CmsFaqRepository faqRepository;
    private final TestimonialRepository testimonialRepository;
    private final ArticleRepository articleRepository;

    public CmsService(CmsPageRepository cmsPageRepository,
                      CityRepository cityRepository,
                      CmsFaqRepository faqRepository,
                      TestimonialRepository testimonialRepository,
                      ArticleRepository articleRepository) {
        this.cmsPageRepository = cmsPageRepository;
        this.cityRepository = cityRepository;
        this.faqRepository = faqRepository;
        this.testimonialRepository = testimonialRepository;
        this.articleRepository = articleRepository;
    }

    // === PUBLIC READ ===

    public CmsPageDto getPageBySlug(String slug) {
        CmsPage page = cmsPageRepository.findBySlugAndStatus(slug, PageStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("CmsPage", slug));
        return toPageDto(page);
    }

    public List<CityDto> getCities() {
        return cityRepository.findByIsActiveTrueOrderBySortOrder().stream().map(this::toCityDto).toList();
    }

    public List<FaqDto> getFaqs() {
        return faqRepository.findByIsPublishedTrueAndDeletedAtIsNullOrderBySortOrderAsc().stream().map(this::toFaqDto).toList();
    }

    public List<TestimonialDto> getTestimonials() {
        return testimonialRepository.findByIsPublishedTrueOrderBySortOrder().stream().map(this::toTestimonialDto).toList();
    }

    public List<ArticleDto> listPublishedArticles() {
        return articleRepository.findByStatusOrderByPublishedAtDesc(PageStatus.PUBLISHED)
                .stream().map(this::toArticleDto).toList();
    }

    public ArticleDto getArticleBySlug(String slug) {
        Article article = articleRepository.findBySlugAndStatus(slug, PageStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Article", slug));
        return toArticleDto(article);
    }

    // === ADMIN: CMS PAGES ===

    public List<CmsPageDto> listPages() {
        return cmsPageRepository.findAll().stream()
                .sorted((a, b) -> b.getUpdatedAt().compareTo(a.getUpdatedAt()))
                .map(this::toPageDto).toList();
    }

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
        if (req.pageType() != null) page.setPageType(req.pageType());
        if (req.status() != null) {
            page.setStatus(req.status());
            if (req.status() == PageStatus.PUBLISHED && page.getPublishedAt() == null) {
                page.setPublishedAt(OffsetDateTime.now());
            }
        }
        return toPageDto(cmsPageRepository.save(page));
    }

    @Transactional
    public void deletePage(UUID id) {
        CmsPage page = cmsPageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CmsPage", id));
        page.setDeletedAt(OffsetDateTime.now());
        cmsPageRepository.save(page);
    }

    // === ADMIN: ARTICLES ===

    public List<ArticleDto> listArticles() {
        return articleRepository.findAll().stream()
                .sorted((a, b) -> b.getUpdatedAt().compareTo(a.getUpdatedAt()))
                .map(this::toArticleDto).toList();
    }

    @Transactional
    public ArticleDto createArticle(ArticleDto req) {
        Article article = new Article();
        article.setSlug(req.slug());
        article.setTitle(req.title());
        article.setContent(req.content());
        article.setExcerpt(req.excerpt());
        article.setCoverImageUrl(req.coverImageUrl());
        if (req.category() != null) article.setCategory(req.category());
        if (req.status() != null) article.setStatus(req.status());
        if (req.status() == PageStatus.PUBLISHED && req.publishedAt() == null) {
            article.setPublishedAt(OffsetDateTime.now());
        }
        return toArticleDto(articleRepository.save(article));
    }

    @Transactional
    public ArticleDto updateArticle(UUID id, ArticleDto req) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article", id));
        if (req.slug() != null) article.setSlug(req.slug());
        if (req.title() != null) article.setTitle(req.title());
        if (req.content() != null) article.setContent(req.content());
        if (req.excerpt() != null) article.setExcerpt(req.excerpt());
        if (req.coverImageUrl() != null) article.setCoverImageUrl(req.coverImageUrl());
        if (req.category() != null) article.setCategory(req.category());
        if (req.status() != null) {
            article.setStatus(req.status());
            if (req.status() == PageStatus.PUBLISHED && article.getPublishedAt() == null) {
                article.setPublishedAt(OffsetDateTime.now());
            }
        }
        return toArticleDto(articleRepository.save(article));
    }

    @Transactional
    public void deleteArticle(UUID id) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article", id));
        article.setDeletedAt(OffsetDateTime.now());
        articleRepository.save(article);
    }

    // === ADMIN: FAQs ===

    public List<FaqDto> listAllFaqs() {
        return faqRepository.findByDeletedAtIsNullOrderBySortOrderAscCreatedAtDesc()
                .stream().map(this::toFaqDto).toList();
    }

    @Transactional
    public FaqDto createFaq(FaqDto req) {
        Faq faq = new Faq();
        faq.setQuestion(req.question());
        faq.setAnswer(req.answer());
        faq.setCategory(req.category());
        faq.setDiagnosticTypeId(req.diagnosticTypeId());
        faq.setPublished(req.isPublished());
        faq.setSortOrder(req.sortOrder());
        return toFaqDto(faqRepository.save(faq));
    }

    @Transactional
    public FaqDto updateFaq(UUID id, FaqDto req) {
        Faq faq = faqRepository.findById(id)
                .filter(f -> f.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Faq", id));
        if (req.question() != null) faq.setQuestion(req.question());
        if (req.answer() != null) faq.setAnswer(req.answer());
        if (req.category() != null) faq.setCategory(req.category());
        faq.setDiagnosticTypeId(req.diagnosticTypeId());
        faq.setPublished(req.isPublished());
        faq.setSortOrder(req.sortOrder());
        return toFaqDto(faqRepository.save(faq));
    }

    @Transactional
    public void deleteFaq(UUID id) {
        Faq faq = faqRepository.findById(id)
                .filter(f -> f.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Faq", id));
        faq.setDeletedAt(OffsetDateTime.now());
        faqRepository.save(faq);
    }

    // === ADMIN: TESTIMONIALS ===

    public List<TestimonialDto> listAllTestimonials() {
        return testimonialRepository.findAll().stream()
                .sorted((a, b) -> Integer.compare(a.getSortOrder(), b.getSortOrder()))
                .map(this::toTestimonialDto).toList();
    }

    @Transactional
    public TestimonialDto createTestimonial(TestimonialDto req) {
        Testimonial t = new Testimonial();
        t.setAuthorName(req.authorName());
        t.setAuthorRole(req.authorRole());
        t.setContent(req.content());
        t.setRating(req.rating());
        t.setSource(req.source());
        t.setPublished(req.isPublished());
        t.setSortOrder(req.sortOrder());
        return toTestimonialDto(testimonialRepository.save(t));
    }

    @Transactional
    public TestimonialDto updateTestimonial(UUID id, TestimonialDto req) {
        Testimonial t = testimonialRepository.findById(id)
                .filter(x -> x.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Testimonial", id));
        if (req.authorName() != null) t.setAuthorName(req.authorName());
        if (req.authorRole() != null) t.setAuthorRole(req.authorRole());
        if (req.content() != null) t.setContent(req.content());
        if (req.rating() != null) t.setRating(req.rating());
        if (req.source() != null) t.setSource(req.source());
        t.setPublished(req.isPublished());
        t.setSortOrder(req.sortOrder());
        return toTestimonialDto(testimonialRepository.save(t));
    }

    @Transactional
    public void deleteTestimonial(UUID id) {
        Testimonial t = testimonialRepository.findById(id)
                .filter(x -> x.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Testimonial", id));
        t.setDeletedAt(OffsetDateTime.now());
        testimonialRepository.save(t);
    }

    // === ADMIN: CITIES ===

    public List<CityDto> listAllCities() {
        return cityRepository.findAll().stream()
                .sorted((a, b) -> Integer.compare(a.getSortOrder(), b.getSortOrder()))
                .map(this::toCityDto).toList();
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

    @Transactional
    public CityDto updateCity(UUID id, CityDto req) {
        City city = cityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("City", id));
        if (req.slug() != null) city.setSlug(req.slug());
        if (req.name() != null) city.setName(req.name());
        if (req.postalCode() != null) city.setPostalCode(req.postalCode());
        if (req.department() != null) city.setDepartment(req.department());
        if (req.lat() != null) city.setLat(req.lat());
        if (req.lng() != null) city.setLng(req.lng());
        city.setActive(req.isActive());
        city.setSortOrder(req.sortOrder());
        return toCityDto(cityRepository.save(city));
    }

    @Transactional
    public void deleteCity(UUID id) {
        cityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("City", id));
        cityRepository.deleteById(id);
    }

    // === MAPPERS ===

    private CmsPageDto toPageDto(CmsPage p) {
        return new CmsPageDto(p.getId(), p.getSlug(), p.getTitle(), p.getContent(), p.getExcerpt(),
                p.getStatus(), p.getPageType(), p.getDiagnosticTypeId(), p.getCityId(),
                p.getPublishedAt(), p.getCreatedAt(), p.getUpdatedAt());
    }

    private CityDto toCityDto(City c) {
        return new CityDto(c.getId(), c.getSlug(), c.getName(), c.getPostalCode(),
                c.getDepartment(), c.getLat(), c.getLng(), c.isActive(), c.getSortOrder(),
                c.getCreatedAt(), c.getUpdatedAt());
    }

    private FaqDto toFaqDto(Faq f) {
        return new FaqDto(f.getId(), f.getQuestion(), f.getAnswer(), f.getCategory(),
                f.getDiagnosticTypeId(), f.isPublished(), f.getSortOrder(),
                f.getCreatedAt(), f.getUpdatedAt());
    }

    private TestimonialDto toTestimonialDto(Testimonial t) {
        return new TestimonialDto(t.getId(), t.getAuthorName(), t.getAuthorRole(), t.getContent(),
                t.getRating(), t.getSource(), t.isPublished(), t.getSortOrder(),
                t.getCreatedAt(), t.getUpdatedAt());
    }

    private ArticleDto toArticleDto(Article a) {
        return new ArticleDto(a.getId(), a.getSlug(), a.getTitle(), a.getContent(), a.getExcerpt(),
                a.getCoverImageUrl(), a.getCategory(), a.getStatus(), a.getPublishedAt(), a.getCreatedAt(), a.getUpdatedAt());
    }
}
