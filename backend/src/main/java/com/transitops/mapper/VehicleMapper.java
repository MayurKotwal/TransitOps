package com.transitops.mapper;

import com.transitops.dto.vehicle.VehicleRequest;
import com.transitops.dto.vehicle.VehicleResponse;
import com.transitops.entity.Vehicle;
import com.transitops.enumtype.VehicleStatus;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface VehicleMapper {
    VehicleResponse toResponse(Vehicle vehicle);

    Vehicle toEntity(VehicleRequest request);

    void updateEntity(VehicleRequest request, @MappingTarget Vehicle vehicle);

    default VehicleStatus defaultStatus(VehicleRequest request) {
        return request.vehicleStatus() == null ? VehicleStatus.AVAILABLE : request.vehicleStatus();
    }
}
