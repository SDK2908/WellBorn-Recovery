package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Doctor;
import com.wellborn.wellborn_recovery.entity.RecoveryAssessment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecoveryAssessmentRepository extends JpaRepository<RecoveryAssessment, Long> {

    List<RecoveryAssessment> findByMotherId(Long motherId);

    List<RecoveryAssessment> findByMotherDoctor(Doctor doctor);

}