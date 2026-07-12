package com.transitops.repository;

import com.transitops.entity.Driver;
import com.transitops.entity.Trip;
import com.transitops.entity.Vehicle;
import com.transitops.enumtype.TripStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface TripRepository extends JpaRepository<Trip, Long> {
    Optional<Trip> findByIdAndSoftDeleteFalse(Long id);

    List<Trip> findBySoftDeleteFalseOrderByCreatedAtDesc();

    List<Trip> findTop8BySoftDeleteFalseOrderByCreatedAtDesc();

    long countByTripStatusAndSoftDeleteFalse(TripStatus tripStatus);

    boolean existsByVehicleAndTripStatusAndSoftDeleteFalse(Vehicle vehicle, TripStatus tripStatus);

    boolean existsByDriverAndTripStatusAndSoftDeleteFalse(Driver driver, TripStatus tripStatus);

    @Query("select coalesce(sum(t.estimatedRevenue),0) from Trip t where t.vehicle = :vehicle and t.tripStatus = com.transitops.enumtype.TripStatus.COMPLETED and t.softDelete = false")
    BigDecimal revenueForVehicle(Vehicle vehicle);
}
