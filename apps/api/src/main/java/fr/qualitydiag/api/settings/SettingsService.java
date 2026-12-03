package fr.qualitydiag.api.settings;

import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.settings.dto.SettingDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SettingsService {

    private final SettingsRepository settingsRepository;

    public SettingsService(SettingsRepository settingsRepository) {
        this.settingsRepository = settingsRepository;
    }

    public List<SettingDto> findPublic() {
        return settingsRepository.findByIsPublicTrue().stream().map(this::toDto).toList();
    }

    public List<SettingDto> findAll() {
        return settingsRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional
    public SettingDto update(String key, String value) {
        Settings s = settingsRepository.findByKey(key)
                .orElseThrow(() -> new ResourceNotFoundException("Setting", key));
        s.setValue(value);
        return toDto(settingsRepository.save(s));
    }

    private SettingDto toDto(Settings s) {
        return new SettingDto(s.getId(), s.getKey(), s.getValue(), s.getDescription(), s.isPublic());
    }
}
