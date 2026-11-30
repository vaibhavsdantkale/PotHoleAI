package com.potholeai.dto;

import com.potholeai.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 120)
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,

        @Size(max = 25)
        String phone,

        @Size(max = 80)
        String city,

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
        String password
    ) {}

    public record LoginRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        String email,

        @NotBlank(message = "Password is required")
        String password
    ) {}

    public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(max = 120)
        String fullName,

        @Size(max = 25)
        String phone,

        @Size(max = 80)
        String city
    ) {}

    public record UserDto(
        Long id,
        String fullName,
        String email,
        String phone,
        String city,
        Role role
    ) {}

    public record AuthResponse(
        String token,
        UserDto user
    ) {}
}
