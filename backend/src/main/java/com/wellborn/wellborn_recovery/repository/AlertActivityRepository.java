
package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.AlertActivity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlertActivityRepository
        extends JpaRepository<AlertActivity, Long> {

    List<AlertActivity>
    findByAlertIdOrderByCreatedAtAsc(Long alertId);
}
