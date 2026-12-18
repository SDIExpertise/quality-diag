package fr.qualitydiag.api.quotesession;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class QuoteSessionTokenServiceTest {

    private final QuoteSessionTokenService service = new QuoteSessionTokenService();

    @Test
    void issueRawToken_producesHighEntropyBase64Url() {
        String token1 = service.issueRawToken();
        String token2 = service.issueRawToken();

        assertThat(token1).isNotEqualTo(token2);
        assertThat(token1).hasSizeGreaterThanOrEqualTo(40);
        assertThat(token1).matches("^[A-Za-z0-9_-]+$"); // base64url, pas de '=', '+', '/'
    }

    @Test
    void hash_isDeterministic_andSha256HexFormatted() {
        String raw = "sample-raw-token-xyz";
        String h1 = service.hash(raw);
        String h2 = service.hash(raw);

        assertThat(h1).isEqualTo(h2);
        assertThat(h1).hasSize(64);
        assertThat(h1).matches("^[0-9a-f]{64}$");
    }

    @Test
    void hash_differsForDifferentInputs() {
        assertThat(service.hash("a")).isNotEqualTo(service.hash("b"));
    }
}
