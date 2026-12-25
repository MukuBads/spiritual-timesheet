package com.bhaktivriksha.timesheet.dto;

import com.bhaktivriksha.timesheet.domain.Role;
import com.bhaktivriksha.timesheet.domain.ScoringType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

public final class AdminDtos {
    public record UpdateUserRequest(Role role, UUID groupId, Boolean active) {}

    public record GroupRequest(@NotBlank String name, String description, UUID leaderId, Boolean active) {}

    public record ActivityRequest(
            @NotBlank String code,
            @NotBlank String name,
            @NotBlank String unit,
            @NotNull ScoringType scoringType,
            @NotNull Map<String, Object> scoringConfig,
            @NotNull @DecimalMin("0.0") BigDecimal maxPoints,
            Boolean active,
            Integer displayOrder
    ) {}
}
