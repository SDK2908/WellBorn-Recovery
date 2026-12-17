package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.dto.ReportDTO;
import com.wellborn.wellborn_recovery.repository.AppointmentRepository;
import com.wellborn.wellborn_recovery.repository.DoctorRepository;
import com.wellborn.wellborn_recovery.repository.MotherRepository;
import com.wellborn.wellborn_recovery.repository.RecoveryAssessmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/report")
public class ReportController {

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private MotherRepository motherRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private RecoveryAssessmentRepository recoveryAssessmentRepository;

    @GetMapping
    public ReportDTO getReport() {

        return new ReportDTO(
                doctorRepository.count(),
                motherRepository.count(),
                appointmentRepository.count(),
                recoveryAssessmentRepository.count()
        );
    }
}