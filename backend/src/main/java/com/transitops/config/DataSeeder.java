package com.transitops.config;

import com.transitops.entity.Role;
import com.transitops.entity.RolePermission;
import com.transitops.entity.User;
import com.transitops.entity.UserRole;
import com.transitops.enumtype.ModuleKey;
import com.transitops.repository.RolePermissionRepository;
import com.transitops.repository.RoleRepository;
import com.transitops.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Seeds only the accounts and permissions required to access a new TransitOps installation.
 * Operational records are intentionally not fabricated: dashboards and reports reflect data
 * entered through the application.
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean enabled;

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled) {
            return;
        }
        Map<String, Role> roles = ensureRoles();
        ensureRoleProfiles(roles);
    }

    private Map<String, Role> ensureRoles() {
        Map<String, Role> roles = new LinkedHashMap<>();
        for (String name : List.of("Admin", "Fleet Manager", "Driver", "Safety Officer", "Financial Analyst")) {
            Role role = roleRepository.findByName(name).orElseGet(() -> {
                Role created = new Role();
                created.setName(name);
                created.setDescription(name + " permissions");
                return roleRepository.save(created);
            });
            roles.put(name, role);
            ensurePermissions(role);
        }
        return roles;
    }

    private void ensurePermissions(Role role) {
        for (ModuleKey module : ModuleKey.values()) {
            if (rolePermissionRepository.findByRoleAndModuleKey(role, module).isPresent()) {
                continue;
            }
            boolean admin = "Admin".equals(role.getName());
            boolean fleet = "Fleet Manager".equals(role.getName())
                    && List.of(ModuleKey.DASHBOARD, ModuleKey.FLEET, ModuleKey.TRIPS, ModuleKey.MAINTENANCE).contains(module);
            boolean driver = "Driver".equals(role.getName()) && List.of(ModuleKey.DASHBOARD, ModuleKey.TRIPS).contains(module);
            boolean safety = "Safety Officer".equals(role.getName()) && List.of(ModuleKey.DASHBOARD, ModuleKey.DRIVERS, ModuleKey.TRIPS).contains(module);
            boolean finance = "Financial Analyst".equals(role.getName()) && List.of(ModuleKey.DASHBOARD, ModuleKey.FUEL_EXPENSES, ModuleKey.ANALYTICS).contains(module);
            boolean allowed = admin || fleet || driver || safety || finance;

            RolePermission permission = new RolePermission();
            permission.setRole(role);
            permission.setModuleKey(module);
            permission.setCanView(allowed);
            permission.setCanCreate(admin || fleet || driver && module == ModuleKey.TRIPS || finance && module == ModuleKey.FUEL_EXPENSES);
            permission.setCanUpdate(admin || fleet || safety && module == ModuleKey.DRIVERS || finance && module == ModuleKey.FUEL_EXPENSES);
            permission.setCanDelete(admin);
            permission.setCanExport(admin || finance || module == ModuleKey.ANALYTICS);
            rolePermissionRepository.save(permission);
        }
    }

    private void ensureRoleProfiles(Map<String, Role> roles) {
        Map<String, String[]> profiles = new LinkedHashMap<>();
        profiles.put("Admin", new String[]{"Aarav Mehta", "admin@transitops.in", "Admin@123", "+91-90000-00001"});
        profiles.put("Fleet Manager", new String[]{"Neha Sharma", "fleet@transitops.in", "Fleet@123", "+91-90000-00002"});
        profiles.put("Driver", new String[]{"Rahul Kumar", "driver@transitops.in", "Driver@123", "+91-90000-00003"});
        profiles.put("Safety Officer", new String[]{"Priya Nair", "safety@transitops.in", "Safety@123", "+91-90000-00004"});
        profiles.put("Financial Analyst", new String[]{"Vikram Singh", "finance@transitops.in", "Finance@123", "+91-90000-00005"});

        profiles.forEach((roleName, profile) -> {
            userRepository.findByEmailIgnoreCaseAndSoftDeleteFalse(profile[1]).ifPresentOrElse(user -> {
                // Migrate only the old generated profile names; never overwrite a named user's password.
                if (roleName.equals(user.getFullName())) {
                    user.setFullName(profile[0]);
                    user.setPhone(profile[3]);
                    user.setPasswordHash(passwordEncoder.encode(profile[2]));
                }
            }, () -> {
                User user = new User();
                user.setFullName(profile[0]);
                user.setEmail(profile[1]);
                user.setPhone(profile[3]);
                user.setPasswordHash(passwordEncoder.encode(profile[2]));
                UserRole userRole = new UserRole();
                userRole.setUser(user);
                userRole.setRole(roles.get(roleName));
                user.getUserRoles().add(userRole);
                userRepository.save(user);
            });
        });
    }
}
