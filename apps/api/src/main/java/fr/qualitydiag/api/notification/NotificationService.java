package fr.qualitydiag.api.notification;

import fr.qualitydiag.api.common.dto.PageResponse;
import fr.qualitydiag.api.common.exception.ResourceNotFoundException;
import fr.qualitydiag.api.notification.dto.NotificationDto;
import fr.qualitydiag.api.user.UserRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public PageResponse<NotificationDto> findAll(UUID userId, Pageable pageable) {
        if (userId != null) {
            return PageResponse.from(notificationRepository.findByUserId(userId, pageable).map(this::toDto));
        }
        return PageResponse.from(notificationRepository.findAll(pageable).map(this::toDto));
    }

    public long countUnread(UUID userId) {
        return notificationRepository.countUnreadByUserId(userId);
    }

    @Transactional
    public NotificationDto markRead(UUID id) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", id));
        n.setRead(true);
        n.setReadAt(OffsetDateTime.now());
        return toDto(notificationRepository.save(n));
    }

    @Transactional
    public void markAllRead(UUID userId) {
        notificationRepository.markAllReadByUserId(userId);
    }

    private NotificationDto toDto(Notification n) {
        return new NotificationDto(n.getId(),
                n.getUser() != null ? n.getUser().getId() : null,
                n.getType(), n.getTitle(), n.getBody(), n.getEntityType(),
                n.getEntityId(), n.isRead(), n.getReadAt(), n.getCreatedAt());
    }
}
