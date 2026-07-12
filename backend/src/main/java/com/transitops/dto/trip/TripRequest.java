package com.transitops.dto.trip;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record TripRequest(
        @NotBlank String source,
        @NotBlank String destination,
        @NotNull Long vehicleId,
        @NotNull Long driverId,
        @Positive double cargoWeight,
        @Positive double plannedDistance,
        @NotNull @DecimalMin("0.0") BigDecimal estimatedRevenue
) {
}
