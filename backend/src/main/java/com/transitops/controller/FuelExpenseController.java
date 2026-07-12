package com.transitops.controller;

import com.transitops.dto.expense.ExpenseRequest;
import com.transitops.dto.expense.ExpenseResponse;
import com.transitops.dto.fuel.FuelLogRequest;
import com.transitops.dto.fuel.FuelLogResponse;
import com.transitops.response.ApiResponse;
import com.transitops.service.FuelExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class FuelExpenseController {
    private final FuelExpenseService fuelExpenseService;

    @GetMapping("/api/fuel")
    public ResponseEntity<ApiResponse<List<FuelLogResponse>>> fuelLogs() {
        return ResponseEntity.ok(ApiResponse.ok("Fuel logs loaded", fuelExpenseService.fuelLogs()));
    }

    @PostMapping("/api/fuel")
    public ResponseEntity<ApiResponse<FuelLogResponse>> createFuel(@Valid @RequestBody FuelLogRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Fuel log created", fuelExpenseService.createFuelLog(request)));
    }

    @GetMapping("/api/expenses")
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>> expenses() {
        return ResponseEntity.ok(ApiResponse.ok("Expenses loaded", fuelExpenseService.expenses()));
    }

    @PostMapping("/api/expenses")
    public ResponseEntity<ApiResponse<ExpenseResponse>> createExpense(@Valid @RequestBody ExpenseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Expense created", fuelExpenseService.createExpense(request)));
    }
}
