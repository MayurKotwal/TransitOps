package com.transitops.repository;

import com.transitops.entity.Role;
import com.transitops.entity.RolePermission;
import com.transitops.enumtype.ModuleKey;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RolePermissionRepository extends JpaRepository<RolePermission, Long> {
    List<RolePermission> findByRole(Role role);

    Optional<RolePermission> findByRoleAndModuleKey(Role role, ModuleKey moduleKey);
}
