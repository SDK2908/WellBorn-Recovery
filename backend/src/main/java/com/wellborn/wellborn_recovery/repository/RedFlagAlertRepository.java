
package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.RedFlagAlert;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface RedFlagAlertRepository
        extends JpaRepository<RedFlagAlert, Long> {

    boolean existsByCheckInId(Long checkInId);

    List<RedFlagAlert>
    findByMotherIdOrderByCreatedAtDesc(Long motherId);

    List<RedFlagAlert>
    findByMotherDoctorIdOrderByCreatedAtDesc(Long doctorId);

    List<RedFlagAlert>
    findByMotherClinicIdOrderByCreatedAtDesc(Long clinicId);

    List<RedFlagAlert>
    findByMotherIdInOrderByCreatedAtDesc(List<Long> motherIds);

    List<RedFlagAlert>
    findByStatusInAndEscalationDueAtLessThanEqual(
            List<String> statuses,
            LocalDateTime time
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from RedFlagAlert a where a.id = :id")
    Optional<RedFlagAlert> findForUpdate(@Param("id") Long id);
}
