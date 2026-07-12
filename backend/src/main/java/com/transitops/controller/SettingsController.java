package com.transitops.controller;

import com.transitops.dto.settings.RolePermissionRequest;
import com.transitops.dto.settings.RolePermissionResponse;
import com.transitops.response.ApiResponse;
import com.transitops.service.SettingsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {
    private final SettingsService settingsService;

    @GetMapping("/permissions")
    public ResponseEntity<ApiResponse<List<RolePermissionResponse>>> permissions() {
        return ResponseEntity.ok(ApiResponse.ok("Permissions loaded", settingsService.permissions()));
    }

    @PutMapping("/permissions")
    public ResponseEntity<ApiResponse<RolePermissionResponse>> update(@Valid @RequestBody RolePermissionRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Permission updated", settingsService.updatePermission(request)));
    }
}
