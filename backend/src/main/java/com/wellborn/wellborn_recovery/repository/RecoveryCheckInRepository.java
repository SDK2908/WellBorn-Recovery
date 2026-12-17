package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Doctor;
import com.wellborn.wellborn_recovery.entity.RecoveryCheckIn;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecoveryCheckInRepository extends JpaRepository<RecoveryCheckIn, Long> {

    List<RecoveryCheckIn> findByMotherId(Long motherId);

    RecoveryCheckIn findTopByMotherIdOrderByIdDesc(Long motherId);

    List<RecoveryCheckIn> findByMotherDoctor(Doctor doctor);


}