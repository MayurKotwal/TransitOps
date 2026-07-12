package com.transitops.serviceImpl;

import com.transitops.dto.driver.DriverRequest;
import com.transitops.dto.driver.DriverResponse;
import com.transitops.entity.Driver;
import com.transitops.enumtype.DriverStatus;
import com.transitops.exception.BusinessException;
import com.transitops.mapper.DriverMapper;
import com.transitops.repository.DriverRepository;
import com.transitops.repository.TripRepository;
import com.transitops.service.DriverService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DriverServiceImpl implements DriverService {
    private final DriverRepository driverRepository;
    private final TripRepository tripRepository;
    private final DriverMapper driverMapper;

    @Override
    @Transactional(readOnly = true)
    public List<DriverResponse> findAll() {
        return driverRepository.findBySoftDeleteFalseOrderByCreatedAtDesc().stream()
                .map(driverMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public DriverResponse findById(Long id) {
        return driverMapper.toResponse(driver(id));
    }

    @Override
    @Transactional
    public DriverResponse create(DriverRequest request) {
        if (request.driverStatus() == DriverStatus.ON_TRIP) {
            throw new BusinessException("Driver status is set to On Trip only when a trip is dispatched");
        }
        if (driverRepository.existsByEmailIgnoreCaseAndSoftDeleteFalse(request.email())) {
            throw new BusinessException("Driver email must be unique");
        }
        if (driverRepository.existsByLicenseNumberIgnoreCaseAndSoftDeleteFalse(request.licenseNumber())) {
            throw new BusinessException("Driver license number must be unique");
        }
        Driver driver = driverMapper.toEntity(request);
        driver.setDriverStatus(request.driverStatus() == null ? DriverStatus.AVAILABLE : request.driverStatus());
        return driverMapper.toResponse(driverRepository.save(driver));
    }

    @Override
    @Transactional
    public DriverResponse update(Long id, DriverRequest request) {
        Driver driver = driver(id);
        if (!driver.getEmail().equalsIgnoreCase(request.email()) && driverRepository.existsByEmailIgnoreCaseAndSoftDeleteFalse(request.email())) {
            throw new BusinessException("Driver email must be unique");
        }
        if (!driver.getLicenseNumber().equalsIgnoreCase(request.licenseNumber()) && driverRepository.existsByLicenseNumberIgnoreCaseAndSoftDeleteFalse(request.licenseNumber())) {
            throw new BusinessException("Driver license number must be unique");
        }
        DriverStatus lockedStatus = driver.getDriverStatus();
        if (request.driverStatus() == DriverStatus.ON_TRIP && lockedStatus != DriverStatus.ON_TRIP) {
            throw new BusinessException("Driver status is set to On Trip only when a trip is dispatched");
        }
        driverMapper.updateEntity(request, driver);
        if (lockedStatus == DriverStatus.ON_TRIP
                || tripRepository.existsByDriverAndTripStatusAndSoftDeleteFalse(driver, com.transitops.enumtype.TripStatus.DISPATCHED)) {
            driver.setDriverStatus(lockedStatus);
        } else if (request.driverStatus() == null) {
            driver.setDriverStatus(lockedStatus);
        }
        return driverMapper.toResponse(driver);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Driver driver = driver(id);
        if (tripRepository.existsByDriverAndTripStatusAndSoftDeleteFalse(driver, com.transitops.enumtype.TripStatus.DISPATCHED)) {
            throw new BusinessException("Driver assigned to an active trip cannot be deleted");
        }
        driver.setSoftDelete(true);
    }

    private Driver driver(Long id) {
        return driverRepository.findByIdAndSoftDeleteFalse(id)
                .orElseThrow(() -> new BusinessException("Driver not found", HttpStatus.NOT_FOUND));
    }
}
