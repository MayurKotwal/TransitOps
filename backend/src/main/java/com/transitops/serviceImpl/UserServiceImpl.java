package com.transitops.serviceImpl;

import com.transitops.dto.auth.RegisterRequest;
import com.transitops.dto.auth.UserResponse;
import com.transitops.entity.Role;
import com.transitops.entity.User;
import com.transitops.entity.UserRole;
import com.transitops.exception.BusinessException;
import com.transitops.repository.RoleRepository;
import com.transitops.repository.UserRepository;
import com.transitops.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void register(RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BusinessException("Passwords do not match");
        }
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new BusinessException("Email already in use");
        }
        Role role = roleRepository.findByName(request.roleName())
                .orElseThrow(() -> new BusinessException("Role not found: " + request.roleName(), HttpStatus.NOT_FOUND));
        User user = new User();
        user.setFullName(request.firstName() + " " + request.lastName());
        user.setEmail(request.email());
        user.setPhone(request.phone());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        UserRole userRole = new UserRole();
        userRole.setUser(user);
        userRole.setRole(role);
        user.getUserRoles().add(userRole);
        userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> findAll() {
        return userRepository.findAll().stream()
                .filter(u -> !u.isSoftDelete())
                .map(u -> new UserResponse(
                        u.getId(),
                        u.getFullName(),
                        u.getEmail(),
                        u.getPhone(),
                        u.getUserRoles().stream().map(ur -> ur.getRole().getName()).toList(),
                        !u.isSoftDelete()
                ))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> roleNames() {
        return roleRepository.findAll().stream()
                .filter(role -> !role.isSoftDelete())
                .map(Role::getName)
                .sorted()
                .toList();
    }
}
