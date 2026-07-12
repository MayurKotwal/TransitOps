package com.transitops.serviceImpl;

import com.transitops.dto.maintenance.MaintenanceRequest;
import com.transitops.dto.maintenance.MaintenanceResponse;
import com.transitops.entity.MaintenanceLog;
import com.transitops.entity.Vehicle;
import com.transitops.enumtype.MaintenanceStatus;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.exception.BusinessException;
import com.transitops.mapper.MaintenanceMapper;
import com.transitops.repository.MaintenanceLogRepository;
import com.transitops.repository.TripRepository;
import com.transitops.repository.VehicleRepository;
import com.transitops.service.MaintenanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MaintenanceServiceImpl implements MaintenanceService {
    private final MaintenanceLogRepository maintenanceLogRepository;
    private final VehicleRepository vehicleRepository;
    private final TripRepository tripRepository;
    private final MaintenanceMapper maintenanceMapper;

    @Override
    @Transactional(readOnly = true)
    public List<MaintenanceResponse> findAll() {
        return maintenanceLogRepository.findBySoftDeleteFalseOrderByCreatedAtDesc().stream()
                .map(maintenanceMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public MaintenanceResponse create(MaintenanceRequest request) {
        Vehicle vehicle = vehicle(request.vehicleId());
        if (vehicle.getVehicleStatus() == VehicleStatus.RETIRED) {
            throw new BusinessException("Retired vehicles cannot be sent to maintenance");
        }
        if (vehicle.getVehicleStatus() == VehicleStatus.ON_TRIP
                || tripRepository.existsByVehicleAndTripStatusAndSoftDeleteFalse(vehicle, com.transitops.enumtype.TripStatus.DISPATCHED)) {
            throw new BusinessException("Vehicle already on trip cannot enter maintenance");
        }
        if (maintenanceLogRepository.existsByVehicleAndMaintenanceStatusInAndSoftDeleteFalse(vehicle, List.of(MaintenanceStatus.OPEN, MaintenanceStatus.IN_PROGRESS))) {
            throw new BusinessException("Vehicle already has an active maintenance record");
        }
        MaintenanceLog log = new MaintenanceLog();
        log.setVehicle(vehicle);
        log.setMaintenanceType(request.maintenanceType());
        log.setDescription(request.description());
        log.setWorkshop(request.workshop());
        log.setCost(request.cost());
        log.setMaintenanceStatus(request.maintenanceStatus() == null ? MaintenanceStatus.OPEN : request.maintenanceStatus());
        log.setScheduledDate(request.scheduledDate());
        log.setCompletedDate(request.completedDate());
        if (log.getMaintenanceStatus() == MaintenanceStatus.OPEN || log.getMaintenanceStatus() == MaintenanceStatus.IN_PROGRESS) {
            vehicle.setVehicleStatus(VehicleStatus.IN_SHOP);
        }
        return maintenanceMapper.toResponse(maintenanceLogRepository.save(log));
    }

    @Override
    @Transactional
    public MaintenanceResponse close(Long id) {
        MaintenanceLog log = maintenanceLogRepository.findByIdAndSoftDeleteFalse(id)
                .orElseThrow(() -> new BusinessException("Maintenance record not found", HttpStatus.NOT_FOUND));
        if (log.getMaintenanceStatus() == MaintenanceStatus.COMPLETED) {
            return maintenanceMapper.toResponse(log);
        }
        log.setMaintenanceStatus(MaintenanceStatus.COMPLETED);
        log.setCompletedDate(LocalDate.now());
        if (log.getVehicle().getVehicleStatus() != VehicleStatus.RETIRED) {
            log.getVehicle().setVehicleStatus(VehicleStatus.AVAILABLE);
        }
        return maintenanceMapper.toResponse(log);
    }

    private Vehicle vehicle(Long id) {
        return vehicleRepository.findByIdAndSoftDeleteFalse(id)
                .orElseThrow(() -> new BusinessException("Vehicle not found", HttpStatus.NOT_FOUND));
    }
}
