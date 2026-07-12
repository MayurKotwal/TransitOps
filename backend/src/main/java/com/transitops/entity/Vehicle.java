package com.transitops.entity;

import com.transitops.enumtype.FuelType;
import com.transitops.enumtype.VehicleStatus;
import com.transitops.enumtype.VehicleType;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "vehicles", indexes = {
        @Index(name = "idx_vehicle_status", columnList = "vehicle_status"),
        @Index(name = "idx_vehicle_type", columnList = "vehicle_type")
})
public class Vehicle extends BaseAuditable {
    @Column(name = "registration_number", nullable = false, unique = true, length = 40)
    private String registrationNumber;

    @Column(name = "vehicle_name", nullable = false, length = 120)
    private String vehicleName;

    @Column(nullable = false, length = 100)
    private String model;

    @Column(nullable = false, length = 100)
    private String manufacturer;

    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_type", nullable = false, length = 40)
    private VehicleType vehicleType;

    @Enumerated(EnumType.STRING)
    @Column(name = "fuel_type", nullable = false, length = 40)
    private FuelType fuelType;

    @Column(nullable = false)
    private double capacity;

    @Column(name = "acquisition_cost", nullable = false, precision = 14, scale = 2)
    private BigDecimal acquisitionCost;

    @Column(name = "current_odometer", nullable = false)
    private double currentOdometer;

    @Column(name = "purchase_date", nullable = false)
    private LocalDate purchaseDate;

    @Column(name = "insurance_expiry", nullable = false)
    private LocalDate insuranceExpiry;

    @Column(name = "fitness_expiry", nullable = false)
    private LocalDate fitnessExpiry;

    @Column(name = "registration_expiry", nullable = false)
    private LocalDate registrationExpiry;

    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_status", nullable = false, length = 40)
    private VehicleStatus vehicleStatus = VehicleStatus.AVAILABLE;

    @Column(name = "image_url")
    private String imageUrl;

    @OneToMany(mappedBy = "vehicle")
    private List<Trip> trips = new ArrayList<>();

    @OneToMany(mappedBy = "vehicle")
    private List<MaintenanceLog> maintenanceLogs = new ArrayList<>();

    @OneToMany(mappedBy = "vehicle")
    private List<FuelLog> fuelLogs = new ArrayList<>();

    @OneToMany(mappedBy = "vehicle")
    private List<Expense> expenses = new ArrayList<>();

    @OneToMany(mappedBy = "vehicle", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VehicleDocument> documents = new ArrayList<>();
}
