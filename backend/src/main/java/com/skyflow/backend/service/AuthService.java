package com.skyflow.backend.service;

import com.skyflow.backend.dto.LoginRequest;
import com.skyflow.backend.dto.AuthResponse;
import com.skyflow.backend.model.User;
import com.skyflow.backend.repository.UserRepository;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    // Standard constructor injection for your dependencies
    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        // 1. Hunt down the user by their email
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UsernameNotFoundException("User profile not found with email: " + request.getEmail()));

        // 2. Safely verify the encrypted password via BCrypt
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password combination.");
        }

        // 3. Issue the signed digital token pass if successful
        String token = jwtService.generateToken(user);

        return new AuthResponse(token, user.getEmail());
    }
}