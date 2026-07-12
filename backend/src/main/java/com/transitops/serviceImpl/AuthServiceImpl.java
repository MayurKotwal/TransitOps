package com.transitops.serviceImpl;

import com.transitops.dto.auth.AuthResponse;
import com.transitops.dto.auth.LoginRequest;
import com.transitops.dto.auth.RefreshRequest;
import com.transitops.entity.User;
import com.transitops.exception.BusinessException;
import com.transitops.jwt.JwtService;
import com.transitops.repository.UserRepository;
import com.transitops.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.email(), request.password()));
        User user = userRepository.findByEmailIgnoreCaseAndSoftDeleteFalse(request.email())
                .orElseThrow(() -> new BusinessException("Invalid email or password", HttpStatus.UNAUTHORIZED));
        List<String> roles = user.getUserRoles().stream().map(userRole -> userRole.getRole().getName()).toList();
        String access = jwtService.generateAccessToken(user.getEmail(), roles, user.getSessionVersion());
        String refresh = jwtService.generateRefreshToken(user.getEmail(), user.getSessionVersion());
        user.setRefreshTokenHash(passwordEncoder.encode(refresh));
        return response(user, roles, access, refresh);
    }

    @Override
    @Transactional
    public AuthResponse refresh(RefreshRequest request) {
        if (!jwtService.isRefreshToken(request.refreshToken())) {
            throw new BusinessException("Invalid refresh token", HttpStatus.UNAUTHORIZED);
        }
        String email = jwtService.subject(request.refreshToken());
        User user = userRepository.findByEmailIgnoreCaseAndSoftDeleteFalse(email)
                .orElseThrow(() -> new BusinessException("Invalid refresh token", HttpStatus.UNAUTHORIZED));
        if (jwtService.sessionVersion(request.refreshToken()) != user.getSessionVersion()
                || user.getRefreshTokenHash() == null
                || !passwordEncoder.matches(request.refreshToken(), user.getRefreshTokenHash())) {
            throw new BusinessException("Refresh token expired or revoked", HttpStatus.UNAUTHORIZED);
        }
        List<String> roles = user.getUserRoles().stream().map(userRole -> userRole.getRole().getName()).toList();
        String access = jwtService.generateAccessToken(user.getEmail(), roles, user.getSessionVersion());
        String refresh = jwtService.generateRefreshToken(user.getEmail(), user.getSessionVersion());
        user.setRefreshTokenHash(passwordEncoder.encode(refresh));
        return response(user, roles, access, refresh);
    }

    @Override
    @Transactional
    public void logout(String email) {
        User user = userRepository.findByEmailIgnoreCaseAndSoftDeleteFalse(email)
                .orElseThrow(() -> new BusinessException("User not found", HttpStatus.NOT_FOUND));
        user.setRefreshTokenHash(null);
        user.setSessionVersion(user.getSessionVersion() + 1);
    }

    private AuthResponse response(User user, List<String> roles, String access, String refresh) {
        return new AuthResponse(access, refresh, "Bearer",
                new AuthResponse.UserSummary(user.getId(), user.getFullName(), user.getEmail(), roles));
    }
}
