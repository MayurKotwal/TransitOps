package com.transitops.dto.vehicle;

import com.transitops.enumtype.FuelType;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.enumtype.VehicleType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;

public record VehicleRequest(
        @NotBlank String registrationNumber,
        @NotBlank String vehicleName,
        @NotBlank String model,
        @NotBlank String manufacturer,
        @NotNull VehicleType vehicleType,
        @NotNull FuelType fuelType,
        @Positive double capacity,
        @NotNull @DecimalMin("0.0") BigDecimal acquisitionCost,
        @DecimalMin("0.0") double currentOdometer,
        @NotNull LocalDate purchaseDate,
        @NotNull LocalDate insuranceExpiry,
        @NotNull LocalDate fitnessExpiry,
        @NotNull LocalDate registrationExpiry,
        VehicleStatus vehicleStatus,
        String imageUrl
) {
}
