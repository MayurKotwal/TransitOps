package com.transitops.dto.dashboard;

import com.transitops.dto.maintenance.MaintenanceResponse;
import com.transitops.dto.trip.TripResponse;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DashboardResponse(
        long activeVehicles,
        long availableVehicles,
        long vehiclesInMaintenance,
        long activeTrips,
        long pendingTrips,
        long driversOnDuty,
        double fleetUtilization,
        BigDecimal fuelCost,
        BigDecimal maintenanceCost,
        List<TripResponse> recentTrips,
        List<MaintenanceResponse> latestMaintenance,
        Map<String, Long> vehicleStatusDistribution,
        List<TrendPoint> fuelTrends
) {
    public record TrendPoint(String label, double value) {
    }
}
