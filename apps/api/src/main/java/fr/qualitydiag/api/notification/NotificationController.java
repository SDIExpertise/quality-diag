package fr.qualitydiag.api.notification;

import fr.qualitydiag.api.common.dto.ApiResponse;
import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.notification.dto.NotificationDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final fr.qualitydiag.api.user.UserRepository userRepository;

    public NotificationController(NotificationService notificationService,
                                   fr.qualitydiag.api.user.UserRepository userRepository) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    @GetMapping
    @Operation(summary = "List notifications")
    public ResponseEntity<ApiResponse<PageResponse<NotificationDto>>> list(
            @AuthenticationPrincipal UserDetails userDetails, Pageable pageable) {
        UUID userId = getUserId(userDetails);
        return ResponseEntity.ok(ApiResponse.ok(notificationService.findAll(userId, pageable)));
    }

    @GetMapping("/unread-count")
    @Operation(summary = "Get unread notification count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> unreadCount(
            @AuthenticationPrincipal UserDetails userDetails) {
        UUID userId = getUserId(userDetails);
        long count = userId != null ? notificationService.countUnread(userId) : 0;
        return ResponseEntity.ok(ApiResponse.ok(Map.of("count", count)));
    }

    @PutMapping("/{id}/read")
    @Operation(summary = "Mark notification as read")
    public ResponseEntity<ApiResponse<NotificationDto>> markRead(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(notificationService.markRead(id)));
    }

    @PutMapping("/read-all")
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<ApiResponse<Void>> markAllRead(@AuthenticationPrincipal UserDetails userDetails) {
        UUID userId = getUserId(userDetails);
        if (userId != null) notificationService.markAllRead(userId);
        return ResponseEntity.ok(ApiResponse.ok(null, "All notifications marked as read"));
    }

    private UUID getUserId(UserDetails userDetails) {
        if (userDetails == null) return null;
        return userRepository.findByEmail(userDetails.getUsername())
                .map(fr.qualitydiag.api.user.User::getId).orElse(null);
    }
}
