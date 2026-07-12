package com.transitops.dto.driver;

import com.transitops.enumtype.DriverStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record DriverRequest(
        @NotBlank String name,
        @Email @NotBlank String email,
        @NotBlank String phone,
        @NotBlank String licenseNumber,
        @NotBlank String licenseCategory,
        @NotNull LocalDate licenseExpiry,
        @NotBlank String address,
        @NotBlank String emergencyContact,
        @Min(0) @Max(100) int safetyScore,
        @Min(0) int experience,
        @NotNull LocalDate joiningDate,
        DriverStatus driverStatus,
        String profilePhotoUrl
) {
}
