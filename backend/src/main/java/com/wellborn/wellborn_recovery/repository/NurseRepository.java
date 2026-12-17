
package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Nurse;
import com.wellborn.wellborn_recovery.entity.Clinic;
import com.wellborn.wellborn_recovery.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NurseRepository
        extends JpaRepository<Nurse, Long> {

    Optional<Nurse> findByUser(User user);

    List<Nurse> findByClinic(Clinic clinic);

    List<Nurse> findByClinicId(Long clinicId);

    List<Nurse> findByClinicIdAndStatus(
            Long clinicId,
            String status
    );

    Optional<Nurse> findByIdAndClinicId(
            Long nurseId,
            Long clinicId
    );

    long countByClinicIdAndStatus(
            Long clinicId,
            String status
    );
}
