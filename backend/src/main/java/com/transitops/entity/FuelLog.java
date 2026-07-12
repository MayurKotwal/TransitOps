package com.transitops.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "fuel_logs", indexes = {
        @Index(name = "idx_fuel_vehicle", columnList = "vehicle_id"),
        @Index(name = "idx_fuel_trip", columnList = "trip_id")
})
public class FuelLog extends BaseAuditable {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trip_id")
    private Trip trip;

    @Column(name = "fuel_quantity", nullable = false)
    private double fuelQuantity;

    @Column(name = "fuel_cost", nullable = false, precision = 14, scale = 2)
    private BigDecimal fuelCost;

    @Column(name = "fuel_station", nullable = false, length = 180)
    private String fuelStation;

    @Column(name = "current_odometer", nullable = false)
    private double currentOdometer;

    @Column(nullable = false)
    private LocalDate date;

    @Column(length = 600)
    private String remarks;
}
