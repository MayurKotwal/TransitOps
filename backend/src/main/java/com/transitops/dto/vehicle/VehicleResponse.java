package com.transitops.dto.vehicle;

import com.transitops.enumtype.FuelType;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.enumtype.VehicleType;

import java.math.BigDecimal;
import java.time.LocalDate;

public record VehicleResponse(
        Long id,
        String registrationNumber,
        String vehicleName,
        String model,
        String manufacturer,
        VehicleType vehicleType,
        FuelType fuelType,
        double capacity,
        BigDecimal acquisitionCost,
        double currentOdometer,
        LocalDate purchaseDate,
        LocalDate insuranceExpiry,
        LocalDate fitnessExpiry,
        LocalDate registrationExpiry,
        VehicleStatus vehicleStatus,
        String imageUrl
) {
}
