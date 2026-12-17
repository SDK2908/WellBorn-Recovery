
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.Clinic;
import com.wellborn.wellborn_recovery.entity.User;
import com.wellborn.wellborn_recovery.repository.ClinicRepository;
import com.wellborn.wellborn_recovery.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class ClinicService {

    @Autowired
    private ClinicRepository clinicRepository;

    @Autowired
    private UserRepository userRepository;

    public Clinic saveClinic(Clinic clinic) {
        return clinicRepository.save(clinic);
    }

    public List<Clinic> getAllClinics() {
        return clinicRepository.findAll();
    }

    public Optional<Clinic> getClinicById(Long id) {
        return clinicRepository.findById(id);
    }

    public Clinic getLoggedInClinic(String username) {

        User user = userRepository.findByUsername(username);

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User account not found"
            );
        }

        Clinic clinic = clinicRepository.findByUser(user);

        if (clinic == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Clinic account not found"
            );
        }

        return clinic;
    }

    @Transactional
    public Clinic updateClinic(Long id, Clinic clinic) {

        Clinic existingClinic = clinicRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Clinic not found"
                        )
                );

        // Basic clinic details
        if (clinic.getClinicName() != null) {

            if (clinic.getClinicName().isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Clinic name cannot be empty"
                );
            }

            existingClinic.setClinicName(
                    clinic.getClinicName().trim()
            );
        }

        if (clinic.getEmail() != null) {
            existingClinic.setEmail(clinic.getEmail());
        }

        if (clinic.getPhoneNumber() != null) {
            existingClinic.setPhoneNumber(
                    clinic.getPhoneNumber()
            );
        }

        if (clinic.getAddress() != null) {
            existingClinic.setAddress(clinic.getAddress());
        }

        if (clinic.getHospitalType() != null) {
            existingClinic.setHospitalType(
                    clinic.getHospitalType()
            );
        }

        // Recovery program configuration
        if (clinic.getProgramWeeks() != null) {

            if (clinic.getProgramWeeks() <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Program duration must be positive"
                );
            }

            existingClinic.setProgramWeeks(
                    clinic.getProgramWeeks()
            );
        }

        if (clinic.getEscalationHours() != null) {

            if (clinic.getEscalationHours() <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Escalation hours must be positive"
                );
            }

            existingClinic.setEscalationHours(
                    clinic.getEscalationHours()
            );
        }

        // Verification and license details cannot
        // be changed through ordinary profile updates.

        boolean readyForGoLive =
                "VERIFIED".equals(
                        existingClinic.getVerificationStatus()
                )
                        && existingClinic.getProgramWeeks() != null
                        && existingClinic.getProgramWeeks() > 0
                        && Boolean.TRUE.equals(
                        existingClinic.getActive()
                );

        existingClinic.setGoLive(readyForGoLive);

        return clinicRepository.save(existingClinic);
    }

    public void deleteClinic(Long id) {
        clinicRepository.deleteById(id);
    }
}
