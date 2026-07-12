package com.transitops.service;

import com.transitops.dto.driver.DriverRequest;
import com.transitops.dto.driver.DriverResponse;

import java.util.List;

public interface DriverService {
    List<DriverResponse> findAll();

    DriverResponse findById(Long id);

    DriverResponse create(DriverRequest request);

    DriverResponse update(Long id, DriverRequest request);

    void delete(Long id);
}
