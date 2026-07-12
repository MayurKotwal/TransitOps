package com.transitops.serviceImpl;

import com.transitops.dto.settings.RolePermissionRequest;
import com.transitops.dto.settings.RolePermissionResponse;
import com.transitops.entity.Role;
import com.transitops.entity.RolePermission;
import com.transitops.exception.BusinessException;
import com.transitops.repository.RolePermissionRepository;
import com.transitops.repository.RoleRepository;
import com.transitops.service.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SettingsServiceImpl implements SettingsService {
    private final RoleRepository roleRepository;
    private final RolePermissionRepository rolePermissionRepository;

    @Override
    @Transactional(readOnly = true)
    public List<RolePermissionResponse> permissions() {
        return rolePermissionRepository.findAll().stream().map(this::response).toList();
    }

    @Override
    @Transactional
    public RolePermissionResponse updatePermission(RolePermissionRequest request) {
        Role role = roleRepository.findById(request.roleId())
                .orElseThrow(() -> new BusinessException("Role not found", HttpStatus.NOT_FOUND));
        RolePermission permission = rolePermissionRepository.findByRoleAndModuleKey(role, request.moduleKey())
                .orElseGet(() -> {
                    RolePermission created = new RolePermission();
                    created.setRole(role);
                    created.setModuleKey(request.moduleKey());
                    return created;
                });
        permission.setCanView(request.canView());
        permission.setCanCreate(request.canCreate());
        permission.setCanUpdate(request.canUpdate());
        permission.setCanDelete(request.canDelete());
        permission.setCanExport(request.canExport());
        return response(rolePermissionRepository.save(permission));
    }

    private RolePermissionResponse response(RolePermission permission) {
        return new RolePermissionResponse(
                permission.getId(),
                permission.getRole().getId(),
                permission.getRole().getName(),
                permission.getModuleKey(),
                permission.isCanView(),
                permission.isCanCreate(),
                permission.isCanUpdate(),
                permission.isCanDelete(),
                permission.isCanExport()
        );
    }
}
