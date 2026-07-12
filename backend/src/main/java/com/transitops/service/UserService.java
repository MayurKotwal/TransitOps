package com.transitops.service;

import com.transitops.dto.auth.RegisterRequest;
import com.transitops.dto.auth.UserResponse;

import java.util.List;

public interface UserService {
    void register(RegisterRequest request);
    List<UserResponse> findAll();
    List<String> roleNames();
}
