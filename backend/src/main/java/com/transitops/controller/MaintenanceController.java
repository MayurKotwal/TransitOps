package com.transitops.controller;

import com.transitops.dto.maintenance.MaintenanceRequest;
import com.transitops.dto.maintenance.MaintenanceResponse;
import com.transitops.response.ApiResponse;
import com.transitops.service.MaintenanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@RequiredArgsConstructor
public class MaintenanceController {
    private final MaintenanceService maintenanceService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<MaintenanceResponse>>> all() {
        return ResponseEntity.ok(ApiResponse.ok("Maintenance records loaded", maintenanceService.findAll()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MaintenanceResponse>> create(@Valid @RequestBody MaintenanceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Maintenance record created", maintenanceService.create(request)));
    }

    @PostMapping("/{id}/close")
    public ResponseEntity<ApiResponse<MaintenanceResponse>> close(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Maintenance closed", maintenanceService.close(id)));
    }
}
