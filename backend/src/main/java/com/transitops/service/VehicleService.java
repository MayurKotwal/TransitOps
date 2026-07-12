package com.transitops.service;

import com.transitops.dto.vehicle.VehicleRequest;
import com.transitops.dto.vehicle.VehicleResponse;

import java.util.List;

public interface VehicleService {
    List<VehicleResponse> findAll();

    VehicleResponse findById(Long id);

    VehicleResponse create(VehicleRequest request);

    VehicleResponse update(Long id, VehicleRequest request);

    void retire(Long id);
}
