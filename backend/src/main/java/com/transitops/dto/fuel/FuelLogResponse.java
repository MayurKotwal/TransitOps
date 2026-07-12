package com.transitops.dto.fuel;

import java.math.BigDecimal;
import java.time.LocalDate;

public record FuelLogResponse(
        Long id,
        Long vehicleId,
        String vehicleName,
        Long tripId,
        String tripNumber,
        double fuelQuantity,
        BigDecimal fuelCost,
        String fuelStation,
        double currentOdometer,
        LocalDate date,
        String remarks
) {
}
