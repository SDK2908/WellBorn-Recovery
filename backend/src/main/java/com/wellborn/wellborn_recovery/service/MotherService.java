
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class MotherService {

    @Autowired
    private MotherRepository motherRepository;

    @Autowired
    private ClinicRepository clinicRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private Clinic requireClinic(String username) {

        User user = userRepository.findByUsername(username);

        Clinic clinic = user == null
                ? null
                : clinicRepository.findByUser(user);

        if (clinic == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Clinic account not found"
            );
        }

        return clinic;
    }

    private Doctor requireDoctor(String username) {

        User user = userRepository.findByUsername(username);

        Doctor doctor = user == null
                ? null
                : doctorRepository.findByUser(user);

        if (doctor == null || doctor.getClinic() == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Doctor account not found"
            );
        }

        return doctor;
    }

    @Transactional
    public Mother enrollMother(
            Long clinicId,
            Long doctorId,
            Mother mother,
            String username) {

        Clinic clinic = requireClinic(username);

        if (!Objects.equals(clinic.getId(), clinicId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Access to this clinic is denied"
            );
        }

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Doctor not found"
                        )
                );

        if (doctor.getClinic() == null ||
                !Objects.equals(
                        doctor.getClinic().getId(),
                        clinic.getId()
                )) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Doctor does not belong to this clinic"
            );
        }

        return createMother(mother, clinic, doctor);
    }

    @Transactional
    public Mother addMother(
            Mother mother,
            String username) {

        Doctor doctor = requireDoctor(username);

        return createMother(
                mother,
                doctor.getClinic(),
                doctor
        );
    }

    private Mother createMother(
            Mother mother,
            Clinic clinic,
            Doctor doctor) {

        if (mother.getFullName() == null ||
                mother.getFullName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mother name is required"
            );
        }

        if (mother.getAge() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid age"
            );
        }

        User requestedUser = mother.getUser();

        if (requestedUser == null ||
                requestedUser.getUsername() == null ||
                requestedUser.getUsername().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Login username is required"
            );
        }

        String username =
                requestedUser.getUsername().trim();

        String password = requestedUser.getPassword();

        if (password == null ||
                password.length() < 12 ||
                password.getBytes(
                        StandardCharsets.UTF_8
                ).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 12 characters and at most 72 UTF-8 bytes"
            );
        }

        if (userRepository.findByUsername(username) != null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Username already exists"
            );
        }

        // Create a new account instead of trusting
        // user IDs or roles from the request.
        User user = new User();

        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole("MOTHER");

        user = userRepository.save(user);

        // Create a new patient record.
        Mother newMother = new Mother();

        newMother.setFullName(
                mother.getFullName().trim()
        );

        newMother.setAge(mother.getAge());
        newMother.setEmail(mother.getEmail());
        newMother.setPhoneNumber(mother.getPhoneNumber());
        newMother.setAddress(mother.getAddress());
        newMother.setDeliveryDate(mother.getDeliveryDate());
        newMother.setDeliveryType(mother.getDeliveryType());

        newMother.setClinic(clinic);
        newMother.setDoctor(doctor);
        newMother.setUser(user);
        newMother.setRecoveryStatus("Recovering");

        return motherRepository.save(newMother);
    }

    public List<Mother> getAllMothers() {
        return motherRepository.findAll();
    }

    public Optional<Mother> getMotherById(Long id) {
        return motherRepository.findById(id);
    }

    public Mother getLoggedInMother(String username) {

        User user = userRepository.findByUsername(username);

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User not found"
            );
        }

        return motherRepository.findByUser(user)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Mother profile not found"
                        )
                );
    }

    public List<Mother> getLoggedInDoctorMothers(
            String username) {

        return motherRepository.findByDoctor(
                requireDoctor(username)
        );
    }

    public List<Mother> getClinicMothers(String username) {

        return motherRepository.findByClinic(
                requireClinic(username)
        );
    }
}
