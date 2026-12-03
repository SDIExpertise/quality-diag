package fr.qualitydiag.api.settings;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.settings.dto.SettingDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@Tag(name = "Settings")
public class SettingsController {

    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping("/public")
    @Operation(summary = "Get public settings")
    public ResponseEntity<ApiResponse<List<SettingDto>>> publicSettings() {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.findPublic()));
    }

    @GetMapping
    @Operation(summary = "Get all settings (admin)")
    public ResponseEntity<ApiResponse<List<SettingDto>>> allSettings() {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.findAll()));
    }

    @PutMapping("/{key}")
    @Operation(summary = "Update a setting value")
    public ResponseEntity<ApiResponse<SettingDto>> update(@PathVariable String key,
                                                          @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.update(key, body.get("value"))));
    }
}
