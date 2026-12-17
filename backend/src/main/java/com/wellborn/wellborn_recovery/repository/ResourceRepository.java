package com.wellborn.wellborn_recovery.repository;

import com.wellborn.wellborn_recovery.entity.Resource;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResourceRepository extends JpaRepository<Resource, Long> {
}