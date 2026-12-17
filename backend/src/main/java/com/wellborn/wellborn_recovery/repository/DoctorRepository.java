package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Clinic;
import com.wellborn.wellborn_recovery.entity.Doctor;
import com.wellborn.wellborn_recovery.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Doctor findByUser(User user);

    List<Doctor> findByClinic(Clinic clinic);


}