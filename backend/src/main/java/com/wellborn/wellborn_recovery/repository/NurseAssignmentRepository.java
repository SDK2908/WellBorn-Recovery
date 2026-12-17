
package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.NurseAssignment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NurseAssignmentRepository
        extends JpaRepository<NurseAssignment, Long> {

    List<NurseAssignment>
    findByNurseIdAndStatus(
            Long nurseId,
            String status
    );

    List<NurseAssignment>
    findByMotherIdAndStatus(
            Long motherId,
            String status
    );

    List<NurseAssignment>
    findByClinicIdAndStatus(
            Long clinicId,
            String status
    );

    List<NurseAssignment>
    findByNurseIdOrderByAssignedAtDesc(
            Long nurseId
    );

    List<NurseAssignment>
    findByMotherIdOrderByAssignedAtDesc(
            Long motherId
    );

    Optional<NurseAssignment>
    findByIdAndClinicId(
            Long assignmentId,
            Long clinicId
    );

    boolean existsByNurseIdAndMotherIdAndStatus(
            Long nurseId,
            Long motherId,
            String status
    );

    long countByNurseIdAndStatus(
            Long nurseId,
            String status
    );
}
