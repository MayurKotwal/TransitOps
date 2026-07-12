package com.transitops.serviceImpl;

import com.transitops.dto.report.ReportSummary;
import com.transitops.entity.Vehicle;
import com.transitops.enumtype.TripStatus;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.repository.ExpenseRepository;
import com.transitops.repository.FuelLogRepository;
import com.transitops.repository.MaintenanceLogRepository;
import com.transitops.repository.TripRepository;
import com.transitops.repository.VehicleRepository;
import com.transitops.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {
    private final VehicleRepository vehicleRepository;
    private final TripRepository tripRepository;
    private final FuelLogRepository fuelLogRepository;
    private final MaintenanceLogRepository maintenanceLogRepository;
    private final ExpenseRepository expenseRepository;

    @Override
    @Transactional(readOnly = true)
    public ReportSummary summary() {
        var vehicles = vehicleRepository.findBySoftDeleteFalseOrderByCreatedAtDesc();
        double totalDistance = tripRepository.findBySoftDeleteFalseOrderByCreatedAtDesc().stream()
                .filter(trip -> trip.getTripStatus() == TripStatus.COMPLETED)
                .mapToDouble(trip -> trip.getActualDistance() == null ? 0 : trip.getActualDistance())
                .sum();
        double fuel = vehicles.stream().mapToDouble(fuelLogRepository::totalFuelByVehicle).sum();
        BigDecimal fuelCost = vehicles.stream().map(fuelLogRepository::totalCostByVehicle).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal maintenance = vehicles.stream().map(maintenanceLogRepository::totalCostByVehicle).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal expenses = vehicles.stream().map(expenseRepository::totalCostByVehicle).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal revenue = vehicles.stream().map(tripRepository::revenueForVehicle).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal acquisition = vehicles.stream().map(Vehicle::getAcquisitionCost).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal operational = fuelCost.add(maintenance).add(expenses);
        double roi = acquisition.signum() == 0 ? 0 : revenue.subtract(maintenance.add(fuelCost))
                .multiply(BigDecimal.valueOf(100))
                .divide(acquisition, 2, RoundingMode.HALF_UP)
                .doubleValue();
        long activeVehicles = vehicles.stream().filter(v -> v.getVehicleStatus() != VehicleStatus.RETIRED).count();
        long onTrip = vehicles.stream().filter(v -> v.getVehicleStatus() == VehicleStatus.ON_TRIP).count();
        double utilization = activeVehicles == 0 ? 0 : Math.round(((double) onTrip * 100 / activeVehicles) * 10.0) / 10.0;
        return new ReportSummary(fuel == 0 ? 0 : Math.round((totalDistance / fuel) * 10.0) / 10.0, utilization, operational, roi);
    }

    @Override
    @Transactional(readOnly = true)
    public String vehicleUtilizationCsv() {
        StringBuilder csv = new StringBuilder("registrationNumber,vehicleName,status,totalFuelCost,totalMaintenanceCost,totalExpenseCost,revenue,roiPercent\n");
        for (Vehicle vehicle : vehicleRepository.findBySoftDeleteFalseOrderByCreatedAtDesc()) {
            BigDecimal fuel = fuelLogRepository.totalCostByVehicle(vehicle);
            BigDecimal maintenance = maintenanceLogRepository.totalCostByVehicle(vehicle);
            BigDecimal expense = expenseRepository.totalCostByVehicle(vehicle);
            BigDecimal revenue = tripRepository.revenueForVehicle(vehicle);
            double roi = vehicle.getAcquisitionCost().signum() == 0 ? 0 : revenue.subtract(maintenance.add(fuel))
                    .multiply(BigDecimal.valueOf(100))
                    .divide(vehicle.getAcquisitionCost(), 2, RoundingMode.HALF_UP)
                    .doubleValue();
            csv.append(vehicle.getRegistrationNumber()).append(',')
                    .append(vehicle.getVehicleName()).append(',')
                    .append(vehicle.getVehicleStatus()).append(',')
                    .append(fuel).append(',')
                    .append(maintenance).append(',')
                    .append(expense).append(',')
                    .append(revenue).append(',')
                    .append(roi).append('\n');
        }
        return csv.toString();
    }
}
