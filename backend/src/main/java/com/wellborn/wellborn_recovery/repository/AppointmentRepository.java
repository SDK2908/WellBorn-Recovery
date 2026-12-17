package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Appointment;
import com.wellborn.wellborn_recovery.entity.Clinic;
import com.wellborn.wellborn_recovery.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByMotherId(Long motherId);

    List<Appointment> findByDoctor(Doctor doctor);

    List<Appointment> findByMotherClinic(Clinic clinic);
    List<Appointment> findByDoctorClinic(
            Clinic clinic
    );

}