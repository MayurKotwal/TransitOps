package com.transitops.dto.auth;

import java.util.List;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        UserSummary user
) {
    public record UserSummary(Long id, String name, String email, List<String> roles) {
    }
}
