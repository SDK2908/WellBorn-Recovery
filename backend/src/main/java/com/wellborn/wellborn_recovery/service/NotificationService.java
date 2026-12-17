package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.Notification;
import com.wellborn.wellborn_recovery.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    public Notification saveNotification(Notification notification) {
        return notificationRepository.save(notification);
    }

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }

    public Notification getNotification(Long id) {
        return notificationRepository.findById(id).orElse(null);
    }

    public Notification updateNotification(Long id, Notification notification) {

        Notification existing = notificationRepository.findById(id).orElse(null);

        if(existing != null){
            existing.setTitle(notification.getTitle());
            existing.setMessage(notification.getMessage());
            existing.setNotificationDate(notification.getNotificationDate());
            existing.setStatus(notification.getStatus());

            return notificationRepository.save(existing);
        }

        return null;
    }

    public Notification acknowledgeNotification(Long id) {

        Notification notification =
                notificationRepository.findById(id)
                        .orElse(null);

        if (notification != null) {

            notification.setStatus("READ");

            return notificationRepository.save(
                    notification
            );
        }

        return null;
    }

    public void deleteNotification(Long id){
        notificationRepository.deleteById(id);
    }
}