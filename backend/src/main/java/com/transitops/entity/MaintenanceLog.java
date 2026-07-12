package com.transitops.entity;

import com.transitops.enumtype.MaintenanceStatus;
import com.transitops.enumtype.MaintenanceType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table(name = "maintenance_logs", indexes = @Index(name = "idx_maintenance_vehicle", columnList = "vehicle_id"))
public class MaintenanceLog extends BaseAuditable {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @Enumerated(EnumType.STRING)
    @Column(name = "maintenance_type", nullable = false, length = 50)
    private MaintenanceType maintenanceType;

    @Column(nullable = false, length = 600)
    private String description;

    @Column(nullable = false, length = 160)
    private String workshop;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal cost;

    @Enumerated(EnumType.STRING)
    @Column(name = "maintenance_status", nullable = false, length = 40)
    private MaintenanceStatus maintenanceStatus = MaintenanceStatus.OPEN;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDate scheduledDate;

    @Column(name = "completed_date")
    private LocalDate completedDate;
}
