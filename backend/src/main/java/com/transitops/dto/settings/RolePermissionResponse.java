package com.transitops.dto.settings;

import com.transitops.enumtype.ModuleKey;

public record RolePermissionResponse(
        Long id,
        Long roleId,
        String roleName,
        ModuleKey moduleKey,
        boolean canView,
        boolean canCreate,
        boolean canUpdate,
        boolean canDelete,
        boolean canExport
) {
}
