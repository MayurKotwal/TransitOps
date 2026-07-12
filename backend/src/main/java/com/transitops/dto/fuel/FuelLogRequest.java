package com.transitops.dto.fuel;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;

public record FuelLogRequest(
        @NotNull Long vehicleId,
        Long tripId,
        @Positive double fuelQuantity,
        @NotNull @DecimalMin("0.0") BigDecimal fuelCost,
        @NotBlank String fuelStation,
        @Positive double currentOdometer,
        @NotNull LocalDate date,
        String remarks
) {
}
