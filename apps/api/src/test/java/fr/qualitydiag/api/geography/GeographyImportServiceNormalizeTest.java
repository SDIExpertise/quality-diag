package fr.qualitydiag.api.geography;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

class GeographyImportServiceNormalizeTest {

    @ParameterizedTest(name = "\"{0}\" → \"{1}\"")
    @CsvSource({
        "Paris,                    paris",
        "Saint-Étienne,            saint etienne",
        "L'Haÿ-les-Roses,          l hay les roses",
        "Croissy-sur-Seine,        croissy sur seine",
        "Noisy-le-Grand,           noisy le grand",
        "Gif-sur-Yvette,           gif sur yvette",
        "Villeneuve-Saint-Georges, villeneuve saint georges",
        "Évry-Courcouronnes,       evry courcouronnes",
        "Île-de-France,            ile de france",
    })
    void normalize_stripsAccentsAndPunctuation(String input, String expected) {
        assertThat(GeographyImportService.normalize(input.trim())).isEqualTo(expected.trim());
    }

    @Test
    void normalize_null_returnsEmptyString() {
        assertThat(GeographyImportService.normalize(null)).isEqualTo("");
    }

    @Test
    void normalize_extraWhitespace_collapsed() {
        assertThat(GeographyImportService.normalize("  Saint  Denis  ")).isEqualTo("saint denis");
    }

    @Test
    void normalize_alreadyNormalized_isIdempotent() {
        String once = GeographyImportService.normalize("Saint-Germain-en-Laye");
        String twice = GeographyImportService.normalize(once);
        assertThat(twice).isEqualTo(once);
    }
}
