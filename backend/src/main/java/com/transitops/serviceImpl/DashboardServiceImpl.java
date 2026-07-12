package com.transitops.serviceImpl;

import com.transitops.dto.dashboard.DashboardResponse;
import com.transitops.enumtype.DriverStatus;
import com.transitops.enumtype.TripStatus;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.mapper.MaintenanceMapper;
import com.transitops.mapper.TripMapper;
import com.transitops.repository.FuelLogRepository;
import com.transitops.repository.MaintenanceLogRepository;
import com.transitops.repository.VehicleRepository;
import com.transitops.repository.DriverRepository;
import com.transitops.repository.TripRepository;
import com.transitops.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {
    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final TripRepository tripRepository;
    private final MaintenanceLogRepository maintenanceLogRepository;
    private final FuelLogRepository fuelLogRepository;
    private final TripMapper tripMapper;
    private final MaintenanceMapper maintenanceMapper;

    @Override
    @Transactional(readOnly = true)
    public DashboardResponse dashboard() {
        long totalVehicles = vehicleRepository.findBySoftDeleteFalseOrderByCreatedAtDesc().size();
        long activeVehicles = totalVehicles - vehicleRepository.countByVehicleStatusAndSoftDeleteFalse(VehicleStatus.RETIRED);
        long available = vehicleRepository.countByVehicleStatusAndSoftDeleteFalse(VehicleStatus.AVAILABLE);
        long inShop = vehicleRepository.countByVehicleStatusAndSoftDeleteFalse(VehicleStatus.IN_SHOP);
        long activeTrips = tripRepository.countByTripStatusAndSoftDeleteFalse(TripStatus.DISPATCHED);
        long pendingTrips = tripRepository.countByTripStatusAndSoftDeleteFalse(TripStatus.DRAFT);
        long driversOnDuty = driverRepository.countByDriverStatusAndSoftDeleteFalse(DriverStatus.ON_TRIP);
        double utilization = activeVehicles == 0 ? 0 : round((double) activeTrips * 100 / activeVehicles);

        Map<String, Long> distribution = new LinkedHashMap<>();
        Arrays.stream(VehicleStatus.values()).forEach(status ->
                distribution.put(status.name(), vehicleRepository.countByVehicleStatusAndSoftDeleteFalse(status)));

        BigDecimal fuelCost = vehicleRepository.findBySoftDeleteFalseOrderByCreatedAtDesc().stream()
                .map(fuelLogRepository::totalCostByVehicle)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal maintenanceCost = vehicleRepository.findBySoftDeleteFalseOrderByCreatedAtDesc().stream()
                .map(maintenanceLogRepository::totalCostByVehicle)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new DashboardResponse(
                activeVehicles,
                available,
                inShop,
                activeTrips,
                pendingTrips,
                driversOnDuty,
                utilization,
                fuelCost,
                maintenanceCost,
                tripRepository.findTop8BySoftDeleteFalseOrderByCreatedAtDesc().stream().map(tripMapper::toResponse).toList(),
                maintenanceLogRepository.findTop6BySoftDeleteFalseOrderByCreatedAtDesc().stream().map(maintenanceMapper::toResponse).toList(),
                distribution,
                fuelLogRepository.findBySoftDeleteFalseOrderByDateDesc().stream()
                        .limit(8)
                        .map(log -> new DashboardResponse.TrendPoint(log.getDate().toString(), log.getFuelCost().doubleValue()))
                        .toList()
        );
    }

    private double round(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
