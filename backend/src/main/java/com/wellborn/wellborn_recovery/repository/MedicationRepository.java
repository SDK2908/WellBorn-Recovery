
package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Medication;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicationRepository
        extends JpaRepository<Medication, Long> {

    List<Medication> findByMotherIdOrderByStartDateDesc(
            Long motherId
    );

    List<Medication> findByDoctorIdOrderByStartDateDesc(
            Long doctorId
    );

    List<Medication> findByMotherIdAndStatus(
            Long motherId,
            String status
    );
}
