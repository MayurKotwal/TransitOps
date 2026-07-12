package com.transitops.repository;

import com.transitops.entity.FuelLog;
import com.transitops.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface FuelLogRepository extends JpaRepository<FuelLog, Long> {
    Optional<FuelLog> findByIdAndSoftDeleteFalse(Long id);

    List<FuelLog> findBySoftDeleteFalseOrderByDateDesc();

    @Query("select coalesce(sum(f.fuelCost),0) from FuelLog f where f.vehicle = :vehicle and f.softDelete = false")
    BigDecimal totalCostByVehicle(Vehicle vehicle);

    @Query("select coalesce(sum(f.fuelQuantity),0) from FuelLog f where f.vehicle = :vehicle and f.softDelete = false")
    double totalFuelByVehicle(Vehicle vehicle);
}
