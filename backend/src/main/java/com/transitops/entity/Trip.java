package com.transitops.entity;

import com.transitops.enumtype.TripStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "trips", indexes = {
        @Index(name = "idx_trip_status", columnList = "trip_status"),
        @Index(name = "idx_trip_vehicle", columnList = "vehicle_id"),
        @Index(name = "idx_trip_driver", columnList = "driver_id")
})
public class Trip extends BaseAuditable {
    @Column(name = "trip_number", nullable = false, unique = true, length = 40)
    private String tripNumber;

    @Column(nullable = false, length = 160)
    private String source;

    @Column(nullable = false, length = 160)
    private String destination;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "driver_id", nullable = false)
    private Driver driver;

    @Column(name = "cargo_weight", nullable = false)
    private double cargoWeight;

    @Column(name = "planned_distance", nullable = false)
    private double plannedDistance;

    @Column(name = "actual_distance")
    private Double actualDistance;

    @Column(name = "estimated_revenue", nullable = false, precision = 14, scale = 2)
    private BigDecimal estimatedRevenue;

    @Column(name = "fuel_consumed")
    private Double fuelConsumed;

    @Column(name = "dispatch_time")
    private Instant dispatchTime;

    @Column(name = "arrival_time")
    private Instant arrivalTime;

    @Column(name = "completion_time")
    private Instant completionTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "trip_status", nullable = false, length = 40)
    private TripStatus tripStatus = TripStatus.DRAFT;

    @OneToMany(mappedBy = "trip")
    private List<FuelLog> fuelLogs = new ArrayList<>();

    @OneToMany(mappedBy = "trip")
    private List<Expense> expenses = new ArrayList<>();
}
