package com.transitops.mapper;

import com.transitops.dto.expense.ExpenseResponse;
import com.transitops.entity.Expense;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ExpenseMapper {
    @Mapping(source = "vehicle.id", target = "vehicleId")
    @Mapping(source = "vehicle.vehicleName", target = "vehicleName")
    @Mapping(source = "trip.id", target = "tripId")
    @Mapping(source = "trip.tripNumber", target = "tripNumber")
    ExpenseResponse toResponse(Expense expense);
}
