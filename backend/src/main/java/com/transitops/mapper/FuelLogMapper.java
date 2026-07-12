package com.transitops.mapper;

import com.transitops.dto.fuel.FuelLogResponse;
import com.transitops.entity.FuelLog;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface FuelLogMapper {
    @Mapping(source = "vehicle.id", target = "vehicleId")
    @Mapping(source = "vehicle.vehicleName", target = "vehicleName")
    @Mapping(source = "trip.id", target = "tripId")
    @Mapping(source = "trip.tripNumber", target = "tripNumber")
    FuelLogResponse toResponse(FuelLog fuelLog);
}
