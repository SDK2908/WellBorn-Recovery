
package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.FamilyConsent;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FamilyConsentRepository
        extends JpaRepository<FamilyConsent, Long> {

    Optional<FamilyConsent> findByFamilyId(
            Long familyId
    );

    List<FamilyConsent> findByFamilyMotherId(
            Long motherId
    );

    Optional<FamilyConsent> findByFamilyIdAndFamilyMotherId(
            Long familyId,
            Long motherId
    );

    Optional<FamilyConsent> findByFamilyUserId(
            Long userId
    );

    long countByFamilyMotherIdAndStatus(
            Long motherId,
            String status
    );
}
