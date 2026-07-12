package com.transitops.serviceImpl;

import com.transitops.dto.expense.ExpenseRequest;
import com.transitops.dto.expense.ExpenseResponse;
import com.transitops.dto.fuel.FuelLogRequest;
import com.transitops.dto.fuel.FuelLogResponse;
import com.transitops.entity.Expense;
import com.transitops.entity.FuelLog;
import com.transitops.entity.Trip;
import com.transitops.entity.Vehicle;
import com.transitops.exception.BusinessException;
import com.transitops.mapper.ExpenseMapper;
import com.transitops.mapper.FuelLogMapper;
import com.transitops.repository.ExpenseRepository;
import com.transitops.repository.FuelLogRepository;
import com.transitops.repository.TripRepository;
import com.transitops.repository.VehicleRepository;
import com.transitops.service.FuelExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FuelExpenseServiceImpl implements FuelExpenseService {
    private final FuelLogRepository fuelLogRepository;
    private final ExpenseRepository expenseRepository;
    private final VehicleRepository vehicleRepository;
    private final TripRepository tripRepository;
    private final FuelLogMapper fuelLogMapper;
    private final ExpenseMapper expenseMapper;

    @Override
    @Transactional(readOnly = true)
    public List<FuelLogResponse> fuelLogs() {
        return fuelLogRepository.findBySoftDeleteFalseOrderByDateDesc().stream()
                .map(fuelLogMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public FuelLogResponse createFuelLog(FuelLogRequest request) {
        Vehicle vehicle = vehicle(request.vehicleId());
        Trip trip = request.tripId() == null ? null : trip(request.tripId());
        if (trip != null && !trip.getVehicle().getId().equals(vehicle.getId())) {
            throw new BusinessException("Fuel log trip must belong to selected vehicle");
        }
        FuelLog log = new FuelLog();
        log.setVehicle(vehicle);
        log.setTrip(trip);
        log.setFuelQuantity(request.fuelQuantity());
        log.setFuelCost(request.fuelCost());
        log.setFuelStation(request.fuelStation());
        log.setCurrentOdometer(request.currentOdometer());
        log.setDate(request.date());
        log.setRemarks(request.remarks());
        if (request.currentOdometer() > vehicle.getCurrentOdometer()) {
            vehicle.setCurrentOdometer(request.currentOdometer());
        }
        return fuelLogMapper.toResponse(fuelLogRepository.save(log));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse> expenses() {
        return expenseRepository.findBySoftDeleteFalseOrderByDateDesc().stream()
                .map(expenseMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public ExpenseResponse createExpense(ExpenseRequest request) {
        Vehicle vehicle = vehicle(request.vehicleId());
        Trip trip = request.tripId() == null ? null : trip(request.tripId());
        if (trip != null && !trip.getVehicle().getId().equals(vehicle.getId())) {
            throw new BusinessException("Expense trip must belong to selected vehicle");
        }
        Expense expense = new Expense();
        expense.setVehicle(vehicle);
        expense.setTrip(trip);
        expense.setExpenseType(request.expenseType());
        expense.setAmount(request.amount());
        expense.setDescription(request.description());
        expense.setDate(request.date());
        return expenseMapper.toResponse(expenseRepository.save(expense));
    }

    private Vehicle vehicle(Long id) {
        return vehicleRepository.findByIdAndSoftDeleteFalse(id)
                .orElseThrow(() -> new BusinessException("Vehicle not found", HttpStatus.NOT_FOUND));
    }

    private Trip trip(Long id) {
        return tripRepository.findByIdAndSoftDeleteFalse(id)
                .orElseThrow(() -> new BusinessException("Trip not found", HttpStatus.NOT_FOUND));
    }
}
