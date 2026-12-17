
package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Family;
import com.wellborn.wellborn_recovery.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FamilyRepository
        extends JpaRepository<Family, Long> {

    List<Family> findByMotherId(
            Long motherId
    );

    Optional<Family> findByUser(
            User user
    );

    Optional<Family> findByUserId(
            Long userId
    );

    Optional<Family> findByIdAndMotherId(
            Long familyId,
            Long motherId
    );

    boolean existsByUserId(
            Long userId
    );

    long countByMotherId(
            Long motherId
    );
}
