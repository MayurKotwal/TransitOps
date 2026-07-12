package com.transitops.dto.report;

import java.math.BigDecimal;
import java.util.List;

public record ReportSummary(
        double fuelEfficiency,
        double fleetUtilization,
        BigDecimal operationalCost,
        double vehicleRoi,
        List<RevenuePoint> monthlyRevenue,
        List<VehicleCost> topCostliestVehicles
) {
    public record RevenuePoint(String label, BigDecimal value) {
    }

    public record VehicleCost(String vehicleName, BigDecimal cost) {
    }
}
