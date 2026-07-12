package com.transitops.repository;

import com.transitops.entity.MaintenanceLog;
import com.transitops.entity.Vehicle;
import com.transitops.enumtype.MaintenanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface MaintenanceLogRepository extends JpaRepository<MaintenanceLog, Long> {
    Optional<MaintenanceLog> findByIdAndSoftDeleteFalse(Long id);

    List<MaintenanceLog> findBySoftDeleteFalseOrderByCreatedAtDesc();

    List<MaintenanceLog> findTop6BySoftDeleteFalseOrderByCreatedAtDesc();

    boolean existsByVehicleAndMaintenanceStatusInAndSoftDeleteFalse(Vehicle vehicle, List<MaintenanceStatus> statuses);

    @Query("select coalesce(sum(m.cost),0) from MaintenanceLog m where m.vehicle = :vehicle and m.softDelete = false")
    BigDecimal totalCostByVehicle(Vehicle vehicle);
}
