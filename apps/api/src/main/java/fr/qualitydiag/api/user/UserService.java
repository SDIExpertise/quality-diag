package fr.qualitydiag.api.user;

import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.user.dto.UpdateUserRequest;
import fr.qualitydiag.api.user.dto.UserDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    public UserService(UserRepository userRepository, RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    public List<UserDto> findAll() {
        return userRepository.findAll().stream()
                .filter(u -> u.getDeletedAt() == null)
                .sorted((a, b) -> a.getLastName().compareToIgnoreCase(b.getLastName()))
                .map(this::toDto)
                .toList();
    }

    public UserDto findById(UUID id) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        return toDto(u);
    }

    @Transactional
    public UserDto update(UUID id, UpdateUserRequest req) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        if (req.firstName() != null) u.setFirstName(req.firstName());
        if (req.lastName() != null) u.setLastName(req.lastName());
        if (req.phone() != null) u.setPhone(req.phone());
        if (req.role() != null) {
            roleRepository.findByName(req.role()).ifPresent(u::setRole);
        }
        return toDto(userRepository.save(u));
    }

    @Transactional
    public UserDto toggleActive(UUID id) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        u.setActive(!u.isActive());
        return toDto(userRepository.save(u));
    }

    private UserDto toDto(User u) {
        return new UserDto(u.getId(), u.getEmail(), u.getFirstName(), u.getLastName(),
                u.getPhone(), u.getRole() != null ? u.getRole().getName() : null,
                u.isActive(), u.getLastLoginAt(), u.getCreatedAt(), u.getUpdatedAt());
    }
}
