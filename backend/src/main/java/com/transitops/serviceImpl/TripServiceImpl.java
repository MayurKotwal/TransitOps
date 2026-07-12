package com.transitops.serviceImpl;

import com.transitops.dto.trip.TripCompleteRequest;
import com.transitops.dto.trip.TripRequest;
import com.transitops.dto.trip.TripResponse;
import com.transitops.entity.Driver;
import com.transitops.entity.Trip;
import com.transitops.entity.TripHistory;
import com.transitops.entity.Vehicle;
import com.transitops.enumtype.DriverStatus;
import com.transitops.enumtype.TripStatus;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.exception.BusinessException;
import com.transitops.mapper.TripMapper;
import com.transitops.repository.DriverRepository;
import com.transitops.repository.TripHistoryRepository;
import com.transitops.repository.TripRepository;
import com.transitops.repository.VehicleRepository;
import com.transitops.service.TripService;
import com.transitops.utils.TripNumberGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TripServiceImpl implements TripService {
    private final TripRepository tripRepository;
    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final TripHistoryRepository tripHistoryRepository;
    private final TripMapper tripMapper;
    private final TripNumberGenerator tripNumberGenerator;

    @Override
    @Transactional(readOnly = true)
    public List<TripResponse> findAll() {
        return tripRepository.findBySoftDeleteFalseOrderByCreatedAtDesc().stream()
                .map(tripMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public TripResponse createDraft(TripRequest request) {
        Vehicle vehicle = vehicle(request.vehicleId());
        Driver driver = driver(request.driverId());
        validateDispatchEligibility(vehicle, driver, request.cargoWeight());
        Trip trip = new Trip();
        trip.setTripNumber(tripNumberGenerator.next());
        trip.setSource(request.source());
        trip.setDestination(request.destination());
        trip.setVehicle(vehicle);
        trip.setDriver(driver);
        trip.setCargoWeight(request.cargoWeight());
        trip.setPlannedDistance(request.plannedDistance());
        trip.setEstimatedRevenue(request.estimatedRevenue());
        trip.setTripStatus(TripStatus.DRAFT);
        Trip saved = tripRepository.save(trip);
        history(saved, null, TripStatus.DRAFT, "Trip draft created");
        return tripMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public TripResponse dispatch(Long id) {
        Trip trip = trip(id);
        if (trip.getTripStatus() != TripStatus.DRAFT) {
            throw new BusinessException("Only draft trips can be dispatched");
        }
        validateDispatchEligibility(trip.getVehicle(), trip.getDriver(), trip.getCargoWeight());
        trip.setTripStatus(TripStatus.DISPATCHED);
        trip.setDispatchTime(Instant.now());
        trip.getVehicle().setVehicleStatus(VehicleStatus.ON_TRIP);
        trip.getDriver().setDriverStatus(DriverStatus.ON_TRIP);
        history(trip, TripStatus.DRAFT, TripStatus.DISPATCHED, "Vehicle and driver moved to On Trip");
        return tripMapper.toResponse(trip);
    }

    @Override
    @Transactional
    public TripResponse complete(Long id, TripCompleteRequest request) {
        Trip trip = trip(id);
        if (trip.getTripStatus() != TripStatus.DISPATCHED) {
            throw new BusinessException("Only dispatched trips can be completed");
        }
        if (request.finalOdometer() < trip.getVehicle().getCurrentOdometer()) {
            throw new BusinessException("Final odometer cannot be lower than current odometer");
        }
        trip.setTripStatus(TripStatus.COMPLETED);
        trip.setActualDistance(request.actualDistance());
        trip.setFuelConsumed(request.fuelConsumed());
        trip.setCompletionTime(Instant.now());
        trip.setArrivalTime(Instant.now());
        trip.getVehicle().setCurrentOdometer(request.finalOdometer());
        trip.getVehicle().setVehicleStatus(VehicleStatus.AVAILABLE);
        trip.getDriver().setDriverStatus(DriverStatus.AVAILABLE);
        history(trip, TripStatus.DISPATCHED, TripStatus.COMPLETED, "Vehicle and driver restored to Available");
        return tripMapper.toResponse(trip);
    }

    @Override
    @Transactional
    public TripResponse cancel(Long id) {
        Trip trip = trip(id);
        if (trip.getTripStatus() == TripStatus.COMPLETED || trip.getTripStatus() == TripStatus.CANCELLED) {
            throw new BusinessException("Completed or cancelled trips cannot be cancelled again");
        }
        TripStatus previous = trip.getTripStatus();
        trip.setTripStatus(TripStatus.CANCELLED);
        if (previous == TripStatus.DISPATCHED) {
            trip.getVehicle().setVehicleStatus(VehicleStatus.AVAILABLE);
            trip.getDriver().setDriverStatus(DriverStatus.AVAILABLE);
        }
        history(trip, previous, TripStatus.CANCELLED, "Trip cancelled and assigned resources restored when required");
        return tripMapper.toResponse(trip);
    }

    private void validateDispatchEligibility(Vehicle vehicle, Driver driver, double cargoWeight) {
        if (vehicle.getVehicleStatus() == VehicleStatus.RETIRED) {
            throw new BusinessException("Retired vehicles cannot be assigned");
        }
        if (vehicle.getVehicleStatus() == VehicleStatus.IN_SHOP) {
            throw new BusinessException("Vehicles under maintenance cannot be assigned");
        }
        if (vehicle.getVehicleStatus() == VehicleStatus.ON_TRIP
                || tripRepository.existsByVehicleAndTripStatusAndSoftDeleteFalse(vehicle, TripStatus.DISPATCHED)) {
            throw new BusinessException("Vehicle already on trip cannot be reused");
        }
        if (driver.getLicenseExpiry().isBefore(LocalDate.now())) {
            throw new BusinessException("Expired license drivers cannot be assigned");
        }
        if (driver.getDriverStatus() == DriverStatus.SUSPENDED) {
            throw new BusinessException("Suspended drivers cannot be assigned");
        }
        if (driver.getDriverStatus() == DriverStatus.ON_TRIP
                || tripRepository.existsByDriverAndTripStatusAndSoftDeleteFalse(driver, TripStatus.DISPATCHED)) {
            throw new BusinessException("Driver already on trip cannot be reused");
        }
        if (driver.getDriverStatus() != DriverStatus.AVAILABLE) {
            throw new BusinessException("Only available drivers can be assigned");
        }
        if (vehicle.getVehicleStatus() != VehicleStatus.AVAILABLE) {
            throw new BusinessException("Only available vehicles can be assigned");
        }
        if (cargoWeight > vehicle.getCapacity()) {
            throw new BusinessException("Cargo weight cannot exceed vehicle capacity");
        }
    }

    private Vehicle vehicle(Long id) {
        return vehicleRepository.findByIdAndSoftDeleteFalse(id)
                .orElseThrow(() -> new BusinessException("Vehicle not found", HttpStatus.NOT_FOUND));
    }

    private Driver driver(Long id) {
        return driverRepository.findByIdAndSoftDeleteFalse(id)
                .orElseThrow(() -> new BusinessException("Driver not found", HttpStatus.NOT_FOUND));
    }

    private Trip trip(Long id) {
        return tripRepository.findByIdAndSoftDeleteFalse(id)
                .orElseThrow(() -> new BusinessException("Trip not found", HttpStatus.NOT_FOUND));
    }

    private void history(Trip trip, TripStatus from, TripStatus to, String note) {
        TripHistory history = new TripHistory();
        history.setTrip(trip);
        history.setFromStatus(from);
        history.setToStatus(to);
        history.setNote(note);
        tripHistoryRepository.save(history);
    }
}
