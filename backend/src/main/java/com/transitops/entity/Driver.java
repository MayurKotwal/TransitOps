package com.transitops.entity;

import com.transitops.enumtype.DriverStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "drivers", indexes = @Index(name = "idx_driver_status", columnList = "driver_status"))
public class Driver extends BaseAuditable {
    @Column(nullable = false, length = 140)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(nullable = false, length = 30)
    private String phone;

    @Column(name = "license_number", nullable = false, unique = true, length = 60)
    private String licenseNumber;

    @Column(name = "license_category", nullable = false, length = 40)
    private String licenseCategory;

    @Column(name = "license_expiry", nullable = false)
    private LocalDate licenseExpiry;

    @Column(nullable = false, length = 500)
    private String address;

    @Column(name = "emergency_contact", nullable = false, length = 30)
    private String emergencyContact;

    @Column(name = "safety_score", nullable = false)
    private int safetyScore;

    @Column(nullable = false)
    private int experience;

    @Column(name = "joining_date", nullable = false)
    private LocalDate joiningDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "driver_status", nullable = false, length = 40)
    private DriverStatus driverStatus = DriverStatus.AVAILABLE;

    @Column(name = "profile_photo_url")
    private String profilePhotoUrl;

    @OneToMany(mappedBy = "driver")
    private List<Trip> trips = new ArrayList<>();
}
