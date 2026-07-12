package com.transitops.dto.report;

import java.math.BigDecimal;

public record ReportSummary(
        double fuelEfficiency,
        double fleetUtilization,
        BigDecimal operationalCost,
        double vehicleRoi
) {
}
