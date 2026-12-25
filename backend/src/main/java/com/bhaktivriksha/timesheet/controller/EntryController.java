package com.bhaktivriksha.timesheet.controller;

import com.bhaktivriksha.timesheet.common.PageResponse;
import com.bhaktivriksha.timesheet.dto.EntryDtos.*;
import com.bhaktivriksha.timesheet.security.CustomUserDetails;
import com.bhaktivriksha.timesheet.service.EntryService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/entries")
public class EntryController {
    private final EntryService entryService;
    public EntryController(EntryService entryService) { this.entryService = entryService; }

    @PostMapping
    public EntryView upsert(@AuthenticationPrincipal CustomUserDetails user, @Valid @RequestBody UpsertEntryRequest req) {
        return entryService.upsert(user.id(), req);
    }

    @GetMapping("/by-date")
    public EntryView byDate(@AuthenticationPrincipal CustomUserDetails user,
                            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return entryService.getByDate(user.id(), date);
    }

    @GetMapping
    public PageResponse<EntryView> history(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return entryService.history(user.id(), from, to, page, size);
    }

    @GetMapping("/stats")
    public MemberStats stats(@AuthenticationPrincipal CustomUserDetails user) {
        return entryService.stats(user.id());
    }
}
