package com.bhaktivriksha.timesheet.controller;

import com.bhaktivriksha.timesheet.common.PageResponse;
import com.bhaktivriksha.timesheet.domain.SadhanaEntry;
import com.bhaktivriksha.timesheet.repository.ReportRepository.*;
import com.bhaktivriksha.timesheet.security.CustomUserDetails;
import com.bhaktivriksha.timesheet.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/leader")
public class LeaderController {
    private final ReportService reportService;
    public LeaderController(ReportService reportService) { this.reportService = reportService; }

    @GetMapping("/entries")
    public PageResponse<SadhanaEntry> entries(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(required = false) UUID groupId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        LocalDate f = from != null ? from : LocalDate.now().minusDays(7);
        LocalDate t = to != null ? to : LocalDate.now();
        return reportService.groupEntries(user, groupId, f, t, page, size);
    }

    @GetMapping("/leaderboard")
    public List<LeaderboardRow> leaderboard(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(required = false) UUID groupId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return reportService.leaderboard(user, groupId,
                from != null ? from : LocalDate.now().minusDays(7),
                to != null ? to : LocalDate.now());
    }

    @GetMapping("/weekly-summary")
    public List<WeeklySummaryRow> weeklySummary(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(required = false) UUID groupId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return reportService.weeklySummary(user, groupId,
                from != null ? from : LocalDate.now().minusDays(28),
                to != null ? to : LocalDate.now());
    }

    @GetMapping("/missing-members")
    public List<MissingMemberRow> missingMembers(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(required = false) UUID groupId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return reportService.missingMembers(user, groupId, date != null ? date : LocalDate.now());
    }

    @GetMapping("/export.csv")
    public ResponseEntity<String> exportCsv(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam(required = false) UUID groupId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        String csv = reportService.exportCsv(user, groupId,
                from != null ? from : LocalDate.now().minusDays(7),
                to != null ? to : LocalDate.now());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=group-sadhana.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }
}
