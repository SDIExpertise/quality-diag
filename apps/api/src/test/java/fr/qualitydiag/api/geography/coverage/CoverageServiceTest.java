package fr.qualitydiag.api.geography.coverage;

import fr.qualitydiag.api.geography.Commune;
import fr.qualitydiag.api.geography.CommuneRepository;
import fr.qualitydiag.api.geography.CoverageStatus;
import fr.qualitydiag.api.geography.CoverageZoneRepository;
import fr.qualitydiag.api.geography.Department;
import fr.qualitydiag.api.geography.Region;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CoverageServiceTest {

    @Mock
    private CommuneRepository communeRepository;

    @Mock
    private CoverageZoneRepository coverageZoneRepository;

    @InjectMocks
    private CoverageService service;

    private Department activeDep;
    private Department inactiveDep;

    @BeforeEach
    void setUp() {
        Region region = new Region();
        region.setCode("11");
        region.setName("Île-de-France");
        region.setActive(true);

        activeDep = new Department();
        activeDep.setRegion(region);
        activeDep.setCode("75");
        activeDep.setName("Paris");
        activeDep.setActive(true);

        inactiveDep = new Department();
        inactiveDep.setRegion(region);
        inactiveDep.setCode("99");
        inactiveDep.setName("Hors zone");
        inactiveDep.setActive(false);
    }

    private Commune buildCommune(Department dep, boolean active, CoverageStatus status) {
        Commune c = new Commune();
        c.setDepartment(dep);
        c.setInseeCode("75056");
        c.setName("Paris");
        c.setNameNormalized("paris");
        c.setPostalCodes(new String[]{"75001"});
        c.setActive(active);
        c.setCoverageStatus(status);
        return c;
    }

    @Test
    void check_communeNotFound_returnsNotCovered() {
        UUID id = UUID.randomUUID();
        when(communeRepository.findById(id)).thenReturn(Optional.empty());

        CoverageService.CoverageResult result = service.check(id);

        assertThat(result.covered()).isFalse();
        assertThat(result.reason()).isEqualTo(CoverageService.CoverageReason.COMMUNE_NOT_FOUND);
        assertThat(result.commune()).isEmpty();
    }

    @Test
    void check_communeInactive_returnsNotCovered() {
        UUID id = UUID.randomUUID();
        Commune c = buildCommune(activeDep, false, CoverageStatus.COVERED);
        when(communeRepository.findById(id)).thenReturn(Optional.of(c));

        CoverageService.CoverageResult result = service.check(id);

        assertThat(result.covered()).isFalse();
        assertThat(result.reason()).isEqualTo(CoverageService.CoverageReason.COMMUNE_INACTIVE);
        assertThat(result.commune()).contains(c);
    }

    @Test
    void check_departmentInactive_returnsNotCovered() {
        UUID id = UUID.randomUUID();
        Commune c = buildCommune(inactiveDep, true, CoverageStatus.COVERED);
        when(communeRepository.findById(id)).thenReturn(Optional.of(c));

        CoverageService.CoverageResult result = service.check(id);

        assertThat(result.covered()).isFalse();
        assertThat(result.reason()).isEqualTo(CoverageService.CoverageReason.DEPARTMENT_INACTIVE);
        assertThat(result.commune()).contains(c);
    }

    @Test
    void check_zoneOverride_covered_returnsCovered() {
        UUID id = UUID.randomUUID();
        // commune par défaut non couverte, mais l'override zone dit "couvert"
        Commune c = buildCommune(activeDep, true, CoverageStatus.NOT_COVERED);
        when(communeRepository.findById(id)).thenReturn(Optional.of(c));
        when(coverageZoneRepository.findOverridesForCommune(c.getId())).thenReturn(List.of(true));

        CoverageService.CoverageResult result = service.check(id);

        assertThat(result.covered()).isTrue();
        assertThat(result.reason()).isEqualTo(CoverageService.CoverageReason.COVERED);
    }

    @Test
    void check_zoneOverride_notCovered_returnsNotCovered() {
        UUID id = UUID.randomUUID();
        Commune c = buildCommune(activeDep, true, CoverageStatus.COVERED);
        when(communeRepository.findById(id)).thenReturn(Optional.of(c));
        when(coverageZoneRepository.findOverridesForCommune(c.getId())).thenReturn(List.of(false));

        CoverageService.CoverageResult result = service.check(id);

        assertThat(result.covered()).isFalse();
        assertThat(result.reason()).isEqualTo(CoverageService.CoverageReason.OUT_OF_COVERAGE);
    }

    @Test
    void check_noOverride_defaultStatusCovered_returnsCovered() {
        UUID id = UUID.randomUUID();
        Commune c = buildCommune(activeDep, true, CoverageStatus.COVERED);
        when(communeRepository.findById(id)).thenReturn(Optional.of(c));
        when(coverageZoneRepository.findOverridesForCommune(c.getId())).thenReturn(List.of());

        CoverageService.CoverageResult result = service.check(id);

        assertThat(result.covered()).isTrue();
        assertThat(result.reason()).isEqualTo(CoverageService.CoverageReason.COVERED);
    }

    @Test
    void check_noOverride_defaultStatusNotCovered_returnsNotCovered() {
        UUID id = UUID.randomUUID();
        Commune c = buildCommune(activeDep, true, CoverageStatus.NOT_COVERED);
        when(communeRepository.findById(id)).thenReturn(Optional.of(c));
        when(coverageZoneRepository.findOverridesForCommune(c.getId())).thenReturn(List.of());

        CoverageService.CoverageResult result = service.check(id);

        assertThat(result.covered()).isFalse();
        assertThat(result.reason()).isEqualTo(CoverageService.CoverageReason.OUT_OF_COVERAGE);
    }
}
