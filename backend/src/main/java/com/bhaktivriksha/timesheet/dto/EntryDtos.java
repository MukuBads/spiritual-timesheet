package com.bhaktivriksha.timesheet.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

public final class EntryDtos {
    public record ItemInput(
            @NotNull UUID activityId,
            BigDecimal numericValue,
            Boolean booleanValue,
            LocalTime timeValue
    ) {}

    public record UpsertEntryRequest(
            @NotNull LocalDate entryDate,
            String notes,
            @NotEmpty @Valid List<ItemInput> items
    ) {}

    public record ItemView(
            UUID activityId,
            BigDecimal numericValue,
            Boolean booleanValue,
            LocalTime timeValue,
            BigDecimal pointsAwarded
    ) {}

    public record EntryView(
            UUID id,
            UUID userId,
            LocalDate entryDate,
            BigDecimal totalPoints,
            String notes,
            List<ItemView> items
    ) {}

    public record MemberStats(
            int currentStreak,
            int longestStreak,
            BigDecimal weeklyPoints,
            BigDecimal monthlyPoints,
            long totalEntries
    ) {}
}
