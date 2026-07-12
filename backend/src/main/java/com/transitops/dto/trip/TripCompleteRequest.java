package com.transitops.dto.trip;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Positive;

public record TripCompleteRequest(
        @Positive double actualDistance,
        @Positive double finalOdometer,
        @DecimalMin("0.0") double fuelConsumed
) {
}
