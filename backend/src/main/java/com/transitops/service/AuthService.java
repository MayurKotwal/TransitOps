package com.transitops.service;

import com.transitops.dto.auth.AuthResponse;
import com.transitops.dto.auth.LoginRequest;
import com.transitops.dto.auth.RefreshRequest;

public interface AuthService {
    AuthResponse login(LoginRequest request);

    AuthResponse refresh(RefreshRequest request);

    void logout(String email);
}
