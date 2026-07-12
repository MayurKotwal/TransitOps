package com.transitops.controller;

import com.transitops.dto.vehicle.VehicleRequest;
import com.transitops.dto.vehicle.VehicleResponse;
import com.transitops.response.ApiResponse;
import com.transitops.service.VehicleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {
    private final VehicleService vehicleService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<VehicleResponse>>> all() {
        return ResponseEntity.ok(ApiResponse.ok("Vehicles loaded", vehicleService.findAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VehicleResponse>> one(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Vehicle loaded", vehicleService.findById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<VehicleResponse>> create(@Valid @RequestBody VehicleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Vehicle created", vehicleService.create(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<VehicleResponse>> update(@PathVariable Long id, @Valid @RequestBody VehicleRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Vehicle updated", vehicleService.update(id, request)));
    }

    @DeleteMapping("/{id}/retire")
    public ResponseEntity<ApiResponse<Void>> retire(@PathVariable Long id) {
        vehicleService.retire(id);
        return ResponseEntity.ok(ApiResponse.ok("Vehicle retired", null));
    }
}
