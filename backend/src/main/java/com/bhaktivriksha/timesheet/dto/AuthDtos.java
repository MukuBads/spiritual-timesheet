package com.bhaktivriksha.timesheet.dto;

import com.bhaktivriksha.timesheet.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public final class AuthDtos {
    public record RegisterRequest(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 100) String password,
            @NotBlank @Size(min = 2, max = 150) String fullName,
            UUID groupId
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record UserProfile(
            UUID id,
            String email,
            String fullName,
            Role role,
            UUID groupId
    ) {}

    public record GroupOption(UUID id, String name, String description) {}
}
