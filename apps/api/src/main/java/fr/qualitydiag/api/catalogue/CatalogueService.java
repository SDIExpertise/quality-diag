package fr.qualitydiag.api.catalogue;

import fr.qualitydiag.api.catalogue.dto.*;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.IntStream;

@Service
public class CatalogueService {

    private final PropertyCategoryRepository propertyCategoryRepository;
    private final AreaRepository areaRepository;
    private final PackRepository packRepository;
    private final PackDiagnosticTypeRepository packDiagnosticTypeRepository;
    private final DiagnosticAreaPriceRepository diagnosticAreaPriceRepository;
    private final DpeStandalonePriceRepository dpeStandalonePriceRepository;
    private final AssainissementStandalonePriceRepository assainissementStandalonePriceRepository;

    public CatalogueService(
            PropertyCategoryRepository propertyCategoryRepository,
            AreaRepository areaRepository,
            PackRepository packRepository,
            PackDiagnosticTypeRepository packDiagnosticTypeRepository,
            DiagnosticAreaPriceRepository diagnosticAreaPriceRepository,
            DpeStandalonePriceRepository dpeStandalonePriceRepository,
            AssainissementStandalonePriceRepository assainissementStandalonePriceRepository) {
        this.propertyCategoryRepository = propertyCategoryRepository;
        this.areaRepository = areaRepository;
        this.packRepository = packRepository;
        this.packDiagnosticTypeRepository = packDiagnosticTypeRepository;
        this.diagnosticAreaPriceRepository = diagnosticAreaPriceRepository;
        this.dpeStandalonePriceRepository = dpeStandalonePriceRepository;
        this.assainissementStandalonePriceRepository = assainissementStandalonePriceRepository;
    }

    // ---- PropertyCategories ----

    public List<PropertyCategoryDto> findAllPropertyCategories() {
        return propertyCategoryRepository.findAllByOrderBySortOrderAsc()
                .stream().map(this::toDto).toList();
    }

    // ---- Areas ----

    public List<AreaDto> findAllAreas() {
        return areaRepository.findAllByOrderBySortOrderAsc()
                .stream().map(this::toDto).toList();
    }

    // ---- Packs ----

    public List<PackDto> findAllPacks() {
        return packRepository.findAllByOrderBySortOrderAsc()
                .stream().map(this::toPackDto).toList();
    }

    @Transactional
    public PackDto createPack(PackDto req) {
        Pack pack = new Pack();
        pack.setSlug(req.slug());
        pack.setName(req.name());
        pack.setSortOrder(req.sortOrder());
        pack.setActive(req.isActive());
        Pack saved = packRepository.save(pack);
        setPackDiagnosticTypes(saved.getId(), req.diagnosticTypeIds());
        return toPackDto(saved);
    }

    @Transactional
    public PackDto updatePack(UUID id, PackDto req) {
        Pack pack = packRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pack", id));
        if (req.slug() != null) pack.setSlug(req.slug());
        if (req.name() != null) pack.setName(req.name());
        pack.setSortOrder(req.sortOrder());
        pack.setActive(req.isActive());
        Pack saved = packRepository.save(pack);
        if (req.diagnosticTypeIds() != null) {
            packDiagnosticTypeRepository.deleteByIdPackId(saved.getId());
            setPackDiagnosticTypes(saved.getId(), req.diagnosticTypeIds());
        }
        return toPackDto(saved);
    }

    @Transactional
    public void deletePack(UUID id) {
        packRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pack", id));
        packDiagnosticTypeRepository.deleteByIdPackId(id);
        packRepository.deleteById(id);
    }

    private void setPackDiagnosticTypes(UUID packId, List<UUID> diagnosticTypeIds) {
        if (diagnosticTypeIds == null || diagnosticTypeIds.isEmpty()) return;
        List<PackDiagnosticType> entries = IntStream.range(0, diagnosticTypeIds.size())
                .mapToObj(i -> new PackDiagnosticType(
                        new PackDiagnosticTypeId(packId, diagnosticTypeIds.get(i)),
                        i * 10))
                .toList();
        packDiagnosticTypeRepository.saveAll(entries);
    }

    // ---- Diagnostic Area Prices ----

    public List<DiagnosticAreaPriceDto> findAllDiagnosticAreaPrices() {
        return diagnosticAreaPriceRepository.findAll()
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public DiagnosticAreaPriceDto updateDiagnosticAreaPrice(UUID id, int priceCents) {
        DiagnosticAreaPrice price = diagnosticAreaPriceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("DiagnosticAreaPrice", id));
        price.setPriceCents(priceCents);
        return toDto(diagnosticAreaPriceRepository.save(price));
    }

    // ---- DPE Standalone Prices ----

    public List<DpeStandalonePriceDto> findAllDpePrices() {
        return dpeStandalonePriceRepository.findAllByOrderByMinAreaSqmAsc()
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public DpeStandalonePriceDto updateDpePrice(UUID id, DpeStandalonePriceDto req) {
        DpeStandalonePrice price = dpeStandalonePriceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("DpeStandalonePrice", id));
        price.setMinAreaSqm(req.minAreaSqm());
        price.setMaxAreaSqm(req.maxAreaSqm());
        price.setPriceCents(req.priceCents());
        price.setLabel(req.label());
        price.setActive(req.isActive());
        return toDto(dpeStandalonePriceRepository.save(price));
    }

    // ---- Assainissement Standalone Prices ----

    public List<AssainissementStandalonePriceDto> findAllAssainissementPrices() {
        return assainissementStandalonePriceRepository.findAllByOrderByPropertyAliasAscMinAreaSqmAsc()
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public AssainissementStandalonePriceDto updateAssainissementPrice(UUID id, AssainissementStandalonePriceDto req) {
        AssainissementStandalonePrice price = assainissementStandalonePriceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AssainissementStandalonePrice", id));
        price.setPropertyAlias(req.propertyAlias());
        price.setMinAreaSqm(req.minAreaSqm());
        price.setMaxAreaSqm(req.maxAreaSqm());
        price.setPriceCents(req.priceCents());
        price.setLabel(req.label());
        price.setActive(req.isActive());
        return toDto(assainissementStandalonePriceRepository.save(price));
    }

    // ---- toDto converters ----

    private PropertyCategoryDto toDto(PropertyCategory pc) {
        return new PropertyCategoryDto(pc.getId(), pc.getAlias(), pc.getName(), pc.getSortOrder());
    }

    private AreaDto toDto(Area area) {
        PropertyCategory pc = area.getPropertyCategory();
        return new AreaDto(
                area.getId(),
                area.getCode(),
                area.getLabel(),
                pc != null ? pc.getId() : null,
                pc != null ? pc.getAlias() : null,
                pc != null ? pc.getName() : null,
                area.getSortOrder());
    }

    private PackDto toPackDto(Pack pack) {
        List<UUID> diagTypeIds = packDiagnosticTypeRepository
                .findByIdPackIdOrderBySortOrderAsc(pack.getId())
                .stream()
                .map(pdt -> pdt.getId().getDiagnosticTypeId())
                .toList();
        return new PackDto(
                pack.getId(),
                pack.getSlug(),
                pack.getName(),
                pack.getSortOrder(),
                pack.isActive(),
                diagTypeIds,
                pack.getCreatedAt());
    }

    private DiagnosticAreaPriceDto toDto(DiagnosticAreaPrice dap) {
        return new DiagnosticAreaPriceDto(
                dap.getId(),
                dap.getDiagnosticTypeId(),
                dap.getAreaId(),
                dap.getPriceCents(),
                dap.isActive());
    }

    private DpeStandalonePriceDto toDto(DpeStandalonePrice p) {
        return new DpeStandalonePriceDto(
                p.getId(),
                p.getMinAreaSqm(),
                p.getMaxAreaSqm(),
                p.getPriceCents(),
                p.getLabel(),
                p.isActive());
    }

    private AssainissementStandalonePriceDto toDto(AssainissementStandalonePrice p) {
        return new AssainissementStandalonePriceDto(
                p.getId(),
                p.getPropertyAlias(),
                p.getMinAreaSqm(),
                p.getMaxAreaSqm(),
                p.getPriceCents(),
                p.getLabel(),
                p.isActive());
    }
}
