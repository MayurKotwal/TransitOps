package com.transitops.repository;

import com.transitops.entity.Expense;
import com.transitops.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    Optional<Expense> findByIdAndSoftDeleteFalse(Long id);

    List<Expense> findBySoftDeleteFalseOrderByDateDesc();

    @Query("select coalesce(sum(e.amount),0) from Expense e where e.vehicle = :vehicle and e.softDelete = false")
    BigDecimal totalCostByVehicle(Vehicle vehicle);
}
