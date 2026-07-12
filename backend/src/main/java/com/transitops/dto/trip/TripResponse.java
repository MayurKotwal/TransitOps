package com.transitops.dto.trip;

import com.transitops.enumtype.TripStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record TripResponse(
        Long id,
        String tripNumber,
        String source,
        String destination,
        Long vehicleId,
        String vehicleName,
        String vehicleRegistrationNumber,
        Long driverId,
        String driverName,
        double cargoWeight,
        double plannedDistance,
        Double actualDistance,
        BigDecimal estimatedRevenue,
        Double fuelConsumed,
        Instant dispatchTime,
        Instant completionTime,
        TripStatus tripStatus
) {
}
