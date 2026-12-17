
package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.MedicationLog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface MedicationLogRepository
        extends JpaRepository<MedicationLog, Long> {

    List<MedicationLog>
    findByMedicationIdOrderByScheduledDateDescScheduledTimeDesc(
            Long medicationId
    );

    List<MedicationLog>
    findByMedicationMotherIdOrderByScheduledDateDescScheduledTimeDesc(
            Long motherId
    );

    Optional<MedicationLog>
    findByMedicationIdAndScheduledDateAndScheduledTime(
            Long medicationId,
            LocalDate scheduledDate,
            LocalTime scheduledTime
    );

    long countByMedicationIdAndStatus(
            Long medicationId,
            String status
    );
}
