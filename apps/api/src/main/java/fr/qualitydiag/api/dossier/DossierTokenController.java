package fr.qualitydiag.api.dossier;

import fr.qualitydiag.api.common.dto.ApiResponse;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;

@RestController
public class DossierTokenController {

    private final DossierTokenService dossierTokenService;

    public DossierTokenController(DossierTokenService dossierTokenService) {
        this.dossierTokenService = dossierTokenService;
    }

    @GetMapping("/api/public/dossier/{token}")
    public ResponseEntity<ApiResponse<DossierView>> getDossier(@PathVariable UUID token) {
        DossierView view = dossierTokenService.getByToken(token);
        return ResponseEntity.ok(ApiResponse.ok(view));
    }

    @GetMapping("/api/public/dossier/{token}/documents/{docId}")
    public ResponseEntity<?> getDocument(@PathVariable UUID token, @PathVariable UUID docId) {
        DossierTokenService.DocumentFile file = dossierTokenService.resolveDocument(token, docId);

        Path path = Path.of(file.filePath());
        if (!Files.exists(path)) {
            return ResponseEntity.notFound().build();
        }

        Resource resource = new FileSystemResource(path);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.filename() + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(resource);
    }

    @PostMapping("/api/interventions/{id}/generate-token")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Map<String, String>>> generateToken(@PathVariable UUID id) {
        UUID token = dossierTokenService.generateToken(id);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("token", token.toString())));
    }
}
