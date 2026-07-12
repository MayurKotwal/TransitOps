package com.transitops.service;

import com.transitops.dto.maintenance.MaintenanceRequest;
import com.transitops.dto.maintenance.MaintenanceResponse;

import java.util.List;

public interface MaintenanceService {
    List<MaintenanceResponse> findAll();

    MaintenanceResponse create(MaintenanceRequest request);

    MaintenanceResponse close(Long id);
}
