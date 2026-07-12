package com.transitops.repository;

import com.transitops.entity.Vehicle;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.enumtype.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    boolean existsByRegistrationNumberIgnoreCaseAndSoftDeleteFalse(String registrationNumber);

    Optional<Vehicle> findByIdAndSoftDeleteFalse(Long id);

    List<Vehicle> findBySoftDeleteFalseOrderByCreatedAtDesc();

    List<Vehicle> findByVehicleStatusAndSoftDeleteFalse(VehicleStatus vehicleStatus);

    long countByVehicleStatusAndSoftDeleteFalse(VehicleStatus vehicleStatus);

    long countByVehicleTypeAndSoftDeleteFalse(VehicleType vehicleType);
}
