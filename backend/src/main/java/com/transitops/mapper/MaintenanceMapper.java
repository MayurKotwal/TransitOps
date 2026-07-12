package com.transitops.mapper;

import com.transitops.dto.maintenance.MaintenanceResponse;
import com.transitops.entity.MaintenanceLog;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MaintenanceMapper {
    @Mapping(source = "vehicle.id", target = "vehicleId")
    @Mapping(source = "vehicle.vehicleName", target = "vehicleName")
    @Mapping(source = "vehicle.registrationNumber", target = "vehicleRegistrationNumber")
    MaintenanceResponse toResponse(MaintenanceLog log);
}
