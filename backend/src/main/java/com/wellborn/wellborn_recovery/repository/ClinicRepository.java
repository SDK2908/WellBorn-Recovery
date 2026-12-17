package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Clinic;
import com.wellborn.wellborn_recovery.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClinicRepository extends JpaRepository<Clinic, Long> {

    Clinic findByUser(User user);

}