
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

@Service
public class RecoveryCheckInService {

    @Autowired
    private RecoveryCheckInRepository recoveryCheckInRepository;

    @Autowired
    private MotherRepository motherRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private RedFlagAlertService redFlagAlertService;

    private static final Set<String> VALID_BLEEDING =
            Set.of("None", "Light", "Moderate", "Heavy");

    private static final Set<String> VALID_MOODS =
            Set.of(
                    "Very Low",
                    "Low",
                    "Neutral",
                    "Good",
                    "Excellent"
            );

    private void validateCheckIn(RecoveryCheckIn checkIn) {

        if (checkIn.getCheckInDate() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Check-in date is required"
            );
        }

        try {
            LocalDate date = LocalDate.parse(
                    checkIn.getCheckInDate()
            );

            if (date.isAfter(LocalDate.now())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Check-in date cannot be in the future"
                );
            }

        } catch (DateTimeParseException exception) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid check-in date"
            );
        }

        if (checkIn.getPainLevel() < 0 ||
                checkIn.getPainLevel() > 10) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Pain level must be between 0 and 10"
            );
        }

        if (checkIn.getSleepHours() < 0 ||
                checkIn.getSleepHours() > 24) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Sleep hours must be between 0 and 24"
            );
        }

        if (!Double.isFinite(checkIn.getTemperature()) ||
                checkIn.getTemperature() < 95 ||
                checkIn.getTemperature() > 110) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a temperature between 95 and 110°F"
            );
        }

        if (checkIn.getBleeding() == null ||
                !VALID_BLEEDING.contains(
                        checkIn.getBleeding()
                )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Select a valid bleeding level"
            );
        }

        if (checkIn.getMood() == null ||
                !VALID_MOODS.contains(checkIn.getMood())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Select a valid mood"
            );
        }

        if (checkIn.getNotes() != null &&
                checkIn.getNotes().length() > 2000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Notes cannot exceed 2000 characters"
            );
        }
    }

    @Transactional
    public RecoveryCheckIn saveCheckIn(
            Long motherId,
            RecoveryCheckIn checkIn) {

        validateCheckIn(checkIn);

        Mother mother = motherRepository
                .findById(motherId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Mother not found"
                        )
                );

        checkIn.setId(null);
        checkIn.setMother(mother);

        RecoveryCheckIn savedCheckIn =
                recoveryCheckInRepository.save(checkIn);

        redFlagAlertService.evaluateCheckIn(savedCheckIn);

        return savedCheckIn;
    }

    private List<RecoveryCheckIn> sortCheckIns(
            List<RecoveryCheckIn> checkIns) {

        return checkIns.stream()
                .sorted(
                        Comparator.comparing(
                                RecoveryCheckIn::getCheckInDate,
                                Comparator.nullsFirst(
                                        Comparator.naturalOrder()
                                )
                        ).thenComparing(
                                RecoveryCheckIn::getId
                        )
                )
                .toList();
    }

    public List<RecoveryCheckIn> getDoctorCheckIns(
            String username) {

        User user = userRepository.findByUsername(username);

        Doctor doctor = user == null
                ? null
                : doctorRepository.findByUser(user);

        if (doctor == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Doctor profile not found"
            );
        }

        return sortCheckIns(
                recoveryCheckInRepository
                        .findByMotherDoctor(doctor)
        );
    }

    public List<RecoveryCheckIn> getAllCheckIns() {

        return sortCheckIns(
                recoveryCheckInRepository.findAll()
        );
    }

    public RecoveryCheckIn getCheckIn(Long id) {

        return recoveryCheckInRepository
                .findById(id)
                .orElse(null);
    }

    public List<RecoveryCheckIn> getMotherCheckIns(
            Long motherId) {

        return sortCheckIns(
                recoveryCheckInRepository
                        .findByMotherId(motherId)
        );
    }

    public void deleteCheckIn(Long id) {

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Clinical check-in records cannot be deleted"
        );
    }

    public List<RecoveryCheckIn> getLoggedInMotherCheckIns(
            String username) {

        User user = userRepository.findByUsername(username);

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User not found"
            );
        }

        Mother mother = motherRepository
                .findByUser(user)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Mother profile not found"
                        )
                );

        return getMotherCheckIns(mother.getId());
    }

    public RecoveryCheckIn getLatestLoggedInMotherCheckIn(
            String username) {

        List<RecoveryCheckIn> checkIns =
                getLoggedInMotherCheckIns(username);

        return checkIns.isEmpty()
                ? null
                : checkIns.get(checkIns.size() - 1);
    }
}
