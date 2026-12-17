
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

@Service
public class DoctorService {

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ClinicRepository clinicRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private final SecureRandom secureRandom =
            new SecureRandom();

    @Transactional
    public Doctor saveDoctor(
            Doctor doctor,
            String username) {

        User clinicUser =
                userRepository.findByUsername(username);

        Clinic clinic = clinicUser == null
                ? null
                : clinicRepository.findByUser(clinicUser);

        if (clinic == null) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Clinic account not found"
            );
        }

        if (doctor.getDoctorName() == null ||
                doctor.getDoctorName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Doctor name is required"
            );
        }

        if (doctor.getEmail() == null ||
                !doctor.getEmail().matches(
                        "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
                )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Valid email address is required"
            );
        }

        String email = doctor.getEmail().trim();

        if (userRepository.findByUsername(email) != null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists"
            );
        }

        byte[] randomBytes = new byte[18];

        secureRandom.nextBytes(randomBytes);

        String tempPassword = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        User user = new User();

        user.setUsername(email);
        user.setPassword(
                passwordEncoder.encode(tempPassword)
        );
        user.setRole("DOCTOR");

        user = userRepository.save(user);

        Doctor newDoctor = new Doctor();

        newDoctor.setDoctorName(
                doctor.getDoctorName().trim()
        );

        newDoctor.setSpecialization(
                doctor.getSpecialization()
        );

        newDoctor.setEmail(email);

        newDoctor.setPhoneNumber(
                doctor.getPhoneNumber()
        );

        newDoctor.setStatus("Active");
        newDoctor.setUser(user);
        newDoctor.setClinic(clinic);

        Doctor savedDoctor =
                doctorRepository.save(newDoctor);

        emailService.sendDoctorCredentials(
                email,
                email,
                tempPassword
        );

        return savedDoctor;
    }

    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAll();
    }

    public Optional<Doctor> getDoctorById(Long id) {
        return doctorRepository.findById(id);
    }

    public Doctor getLoggedInDoctor(String username) {

        User user = userRepository.findByUsername(username);

        if (user == null) {
            return null;
        }

        return doctorRepository.findByUser(user);
    }

    public Doctor updateDoctor(Long id, Doctor doctor) {

        Doctor existingDoctor = doctorRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Doctor not found"
                        )
                );

        if (doctor.getDoctorName() != null) {
            existingDoctor.setDoctorName(
                    doctor.getDoctorName()
            );
        }

        if (doctor.getSpecialization() != null) {
            existingDoctor.setSpecialization(
                    doctor.getSpecialization()
            );
        }

        if (doctor.getPhoneNumber() != null) {
            existingDoctor.setPhoneNumber(
                    doctor.getPhoneNumber()
            );
        }

        if (doctor.getStatus() != null) {
            existingDoctor.setStatus(
                    doctor.getStatus()
            );
        }

        return doctorRepository.save(existingDoctor);
    }

    public List<Doctor> getClinicDoctors(String username) {

        User user = userRepository.findByUsername(username);

        if (user == null) {
            return List.of();
        }

        Clinic clinic = clinicRepository.findByUser(user);

        if (clinic == null) {
            return List.of();
        }

        return doctorRepository.findByClinic(clinic);
    }

    public void deleteDoctor(Long id) {
        doctorRepository.deleteById(id);
    }
}
