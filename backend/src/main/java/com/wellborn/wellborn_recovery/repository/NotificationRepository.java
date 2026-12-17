package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
}