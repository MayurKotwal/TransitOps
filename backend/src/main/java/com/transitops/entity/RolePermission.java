package com.transitops.entity;

import com.transitops.enumtype.ModuleKey;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(
        name = "role_permissions",
        uniqueConstraints = @UniqueConstraint(name = "uk_role_module", columnNames = {"role_id", "module_key"}),
        indexes = @Index(name = "idx_role_permission_module", columnList = "module_key")
)
public class RolePermission extends BaseAuditable {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(name = "module_key", nullable = false, length = 40)
    private ModuleKey moduleKey;

    @Column(nullable = false)
    private boolean canView;

    @Column(nullable = false)
    private boolean canCreate;

    @Column(nullable = false)
    private boolean canUpdate;

    @Column(nullable = false)
    private boolean canDelete;

    @Column(nullable = false)
    private boolean canExport;
}
