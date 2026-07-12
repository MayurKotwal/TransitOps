package com.transitops.dto.maintenance;

import com.transitops.enumtype.MaintenanceStatus;
import com.transitops.enumtype.MaintenanceType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MaintenanceRequest(
        @NotNull Long vehicleId,
        @NotNull MaintenanceType maintenanceType,
        @NotBlank String description,
        @NotBlank String workshop,
        @NotNull @DecimalMin("0.0") BigDecimal cost,
        MaintenanceStatus maintenanceStatus,
        @NotNull LocalDate scheduledDate,
        LocalDate completedDate
) {
}
