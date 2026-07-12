package com.transitops.repository;

import com.transitops.entity.Driver;
import com.transitops.enumtype.DriverStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    boolean existsByEmailIgnoreCaseAndSoftDeleteFalse(String email);

    boolean existsByLicenseNumberIgnoreCaseAndSoftDeleteFalse(String licenseNumber);

    Optional<Driver> findByIdAndSoftDeleteFalse(Long id);

    List<Driver> findBySoftDeleteFalseOrderByCreatedAtDesc();

    long countByDriverStatusAndSoftDeleteFalse(DriverStatus driverStatus);
}
