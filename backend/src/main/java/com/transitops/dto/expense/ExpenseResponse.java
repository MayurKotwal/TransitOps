package com.transitops.dto.expense;

import com.transitops.enumtype.ExpenseType;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpenseResponse(
        Long id,
        Long vehicleId,
        String vehicleName,
        Long tripId,
        String tripNumber,
        ExpenseType expenseType,
        BigDecimal amount,
        String description,
        LocalDate date
) {
}
