package com.transitops.service;

import com.transitops.dto.expense.ExpenseRequest;
import com.transitops.dto.expense.ExpenseResponse;
import com.transitops.dto.fuel.FuelLogRequest;
import com.transitops.dto.fuel.FuelLogResponse;

import java.util.List;

public interface FuelExpenseService {
    List<FuelLogResponse> fuelLogs();

    FuelLogResponse createFuelLog(FuelLogRequest request);

    List<ExpenseResponse> expenses();

    ExpenseResponse createExpense(ExpenseRequest request);
}
