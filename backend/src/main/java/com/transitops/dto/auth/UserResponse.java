package com.transitops.dto.auth;

import java.util.List;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        List<String> roles,
        boolean enabled
) {
}
