package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Clinic;
import com.wellborn.wellborn_recovery.entity.Doctor;
import com.wellborn.wellborn_recovery.entity.Mother;
import com.wellborn.wellborn_recovery.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MotherRepository extends JpaRepository<Mother, Long> {

    Optional<Mother> findByUser(User user);

    List<Mother> findByDoctor(Doctor doctor);

    List<Mother> findByClinic(Clinic clinic);

}