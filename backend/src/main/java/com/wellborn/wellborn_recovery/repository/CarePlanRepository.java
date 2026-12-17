package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.CarePlan;
import com.wellborn.wellborn_recovery.entity.Doctor;
import com.wellborn.wellborn_recovery.entity.Mother;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CarePlanRepository extends JpaRepository<CarePlan, Long> {

    List<CarePlan> findByMother(Mother mother);

    List<CarePlan> findByMotherDoctor(Doctor doctor);

}