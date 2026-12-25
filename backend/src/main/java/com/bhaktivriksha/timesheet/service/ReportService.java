package com.bhaktivriksha.timesheet.service;

import com.bhaktivriksha.timesheet.common.AppException;
import com.bhaktivriksha.timesheet.common.PageResponse;
import com.bhaktivriksha.timesheet.domain.Group;
import com.bhaktivriksha.timesheet.domain.Role;
import com.bhaktivriksha.timesheet.domain.SadhanaEntry;
import com.bhaktivriksha.timesheet.repository.GroupRepository;
import com.bhaktivriksha.timesheet.repository.ReportRepository;
import com.bhaktivriksha.timesheet.repository.ReportRepository.*;
import com.bhaktivriksha.timesheet.repository.SadhanaEntryRepository;
import com.bhaktivriksha.timesheet.security.CustomUserDetails;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class ReportService {
    private final GroupRepository groupRepo;
    private final SadhanaEntryRepository entryRepo;
    private final ReportRepository reportRepo;

    public ReportService(GroupRepository groupRepo, SadhanaEntryRepository entryRepo, ReportRepository reportRepo) {
        this.groupRepo = groupRepo;
        this.entryRepo = entryRepo;
        this.reportRepo = reportRepo;
    }

    public UUID resolveAuthorizedGroupId(CustomUserDetails user, UUID requestedGroupId) {
        if (user.role() == Role.ADMIN) {
            if (requestedGroupId != null) return requestedGroupId;
            return groupRepo.findByActiveTrueOrderByNameAsc().stream().findFirst()
                    .map(Group::getId)
                    .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "No active groups"));
        }
        Group led = groupRepo.findByLeaderId(user.id())
                .orElseThrow(() -> new AppException(HttpStatus.FORBIDDEN, "You are not assigned as leader of any group"));
        if (requestedGroupId != null && !led.getId().equals(requestedGroupId)) {
            throw new AppException(HttpStatus.FORBIDDEN, "Leaders can only view their own group");
        }
        return led.getId();
    }

    @Transactional(readOnly = true)
    public PageResponse<SadhanaEntry> groupEntries(CustomUserDetails user, UUID groupId, LocalDate from, LocalDate to, int page, int size) {
        UUID gid = resolveAuthorizedGroupId(user, groupId);
        return PageResponse.from(entryRepo.findByGroupAndDateRange(gid, from, to, PageRequest.of(page, Math.min(size, 100))));
    }

    public List<LeaderboardRow> leaderboard(CustomUserDetails user, UUID groupId, LocalDate from, LocalDate to) {
        return reportRepo.groupLeaderboard(resolveAuthorizedGroupId(user, groupId), from, to);
    }

    public List<WeeklySummaryRow> weeklySummary(CustomUserDetails user, UUID groupId, LocalDate from, LocalDate to) {
        return reportRepo.groupWeeklySummary(resolveAuthorizedGroupId(user, groupId), from, to);
    }

    public List<MissingMemberRow> missingMembers(CustomUserDetails user, UUID groupId, LocalDate date) {
        return reportRepo.missingMembersForDate(resolveAuthorizedGroupId(user, groupId), date);
    }

    public String exportCsv(CustomUserDetails user, UUID groupId, LocalDate from, LocalDate to) {
        List<LeaderboardRow> rows = leaderboard(user, groupId, from, to);
        StringBuilder sb = new StringBuilder("rank,full_name,entries_count,total_points\n");
        for (LeaderboardRow r : rows) {
            sb.append(r.rank()).append(",\"")
              .append(r.fullName().replace("\"", "\"\"")).append("\",")
              .append(r.entriesCount()).append(",")
              .append(r.totalPoints()).append("\n");
        }
        return sb.toString();
    }
}
