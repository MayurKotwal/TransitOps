package com.transitops.dto.driver;

import com.transitops.enumtype.DriverStatus;

import java.time.LocalDate;

public record DriverResponse(
        Long id,
        String name,
        String email,
        String phone,
        String licenseNumber,
        String licenseCategory,
        LocalDate licenseExpiry,
        String address,
        String emergencyContact,
        int safetyScore,
        int experience,
        LocalDate joiningDate,
        DriverStatus driverStatus,
        String profilePhotoUrl
) {
}
