package com.transitops.dto.settings;

import com.transitops.enumtype.ModuleKey;
import jakarta.validation.constraints.NotNull;

public record RolePermissionRequest(
        @NotNull Long roleId,
        @NotNull ModuleKey moduleKey,
        boolean canView,
        boolean canCreate,
        boolean canUpdate,
        boolean canDelete,
        boolean canExport
) {
}
