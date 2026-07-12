package com.transitops.dto.maintenance;

import com.transitops.enumtype.MaintenanceStatus;
import com.transitops.enumtype.MaintenanceType;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MaintenanceResponse(
        Long id,
        Long vehicleId,
        String vehicleName,
        String vehicleRegistrationNumber,
        MaintenanceType maintenanceType,
        String description,
        String workshop,
        BigDecimal cost,
        MaintenanceStatus maintenanceStatus,
        LocalDate scheduledDate,
        LocalDate completedDate
) {
}
