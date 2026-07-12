package com.transitops.dto.expense;

import com.transitops.enumtype.ExpenseType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpenseRequest(
        @NotNull Long vehicleId,
        Long tripId,
        @NotNull ExpenseType expenseType,
        @NotNull @DecimalMin("0.0") BigDecimal amount,
        @NotBlank String description,
        @NotNull LocalDate date
) {
}
