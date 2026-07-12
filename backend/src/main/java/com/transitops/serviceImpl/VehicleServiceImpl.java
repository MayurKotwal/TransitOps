package com.transitops.serviceImpl;

import com.transitops.dto.vehicle.VehicleRequest;
import com.transitops.dto.vehicle.VehicleResponse;
import com.transitops.entity.Vehicle;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.exception.BusinessException;
import com.transitops.mapper.VehicleMapper;
import com.transitops.repository.TripRepository;
import com.transitops.repository.VehicleRepository;
import com.transitops.service.VehicleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleServiceImpl implements VehicleService {
    private final VehicleRepository vehicleRepository;
    private final TripRepository tripRepository;
    private final VehicleMapper vehicleMapper;

    @Override
    @Transactional(readOnly = true)
    public List<VehicleResponse> findAll() {
        return vehicleRepository.findBySoftDeleteFalseOrderByCreatedAtDesc().stream()
                .map(vehicleMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public VehicleResponse findById(Long id) {
        return vehicleMapper.toResponse(vehicle(id));
    }

    @Override
    @Transactional
    public VehicleResponse create(VehicleRequest request) {
        if (vehicleRepository.existsByRegistrationNumberIgnoreCaseAndSoftDeleteFalse(request.registrationNumber())) {
            throw new BusinessException("Vehicle registration number must be unique");
        }
        Vehicle vehicle = vehicleMapper.toEntity(request);
        vehicle.setVehicleStatus(request.vehicleStatus() == null ? VehicleStatus.AVAILABLE : request.vehicleStatus());
        return vehicleMapper.toResponse(vehicleRepository.save(vehicle));
    }

    @Override
    @Transactional
    public VehicleResponse update(Long id, VehicleRequest request) {
        Vehicle vehicle = vehicle(id);
        if (!vehicle.getRegistrationNumber().equalsIgnoreCase(request.registrationNumber())
                && vehicleRepository.existsByRegistrationNumberIgnoreCaseAndSoftDeleteFalse(request.registrationNumber())) {
            throw new BusinessException("Vehicle registration number must be unique");
        }
        VehicleStatus lockedStatus = vehicle.getVehicleStatus();
        vehicleMapper.updateEntity(request, vehicle);
        if (lockedStatus == VehicleStatus.ON_TRIP || lockedStatus == VehicleStatus.IN_SHOP) {
            vehicle.setVehicleStatus(lockedStatus);
        } else if (request.vehicleStatus() == null) {
            vehicle.setVehicleStatus(lockedStatus);
        }
        return vehicleMapper.toResponse(vehicle);
    }

    @Override
    @Transactional
    public void retire(Long id) {
        Vehicle vehicle = vehicle(id);
        if (tripRepository.existsByVehicleAndTripStatusAndSoftDeleteFalse(vehicle, com.transitops.enumtype.TripStatus.DISPATCHED)) {
            throw new BusinessException("Vehicle already on trip cannot be retired");
        }
        vehicle.setVehicleStatus(VehicleStatus.RETIRED);
    }

    private Vehicle vehicle(Long id) {
        return vehicleRepository.findByIdAndSoftDeleteFalse(id)
                .orElseThrow(() -> new BusinessException("Vehicle not found", HttpStatus.NOT_FOUND));
    }
}
