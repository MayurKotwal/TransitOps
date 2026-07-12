package com.transitops.service;

import com.transitops.dto.settings.RolePermissionRequest;
import com.transitops.dto.settings.RolePermissionResponse;

import java.util.List;

public interface SettingsService {
    List<RolePermissionResponse> permissions();

    RolePermissionResponse updatePermission(RolePermissionRequest request);
}
