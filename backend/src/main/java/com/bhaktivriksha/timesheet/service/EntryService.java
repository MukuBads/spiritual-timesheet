package com.bhaktivriksha.timesheet.service;

import com.bhaktivriksha.timesheet.common.AppException;
import com.bhaktivriksha.timesheet.common.PageResponse;
import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.SadhanaEntry;
import com.bhaktivriksha.timesheet.domain.SadhanaEntryItem;
import com.bhaktivriksha.timesheet.dto.EntryDtos.*;
import com.bhaktivriksha.timesheet.repository.ActivityRepository;
import com.bhaktivriksha.timesheet.repository.SadhanaEntryRepository;
import com.bhaktivriksha.timesheet.scoring.ScoringEngine;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class EntryService {
    private static final BigDecimal CHANTING_DAILY_CAP = new BigDecimal("72.00");

    private final SadhanaEntryRepository entryRepo;
    private final ActivityRepository activityRepo;
    private final ScoringEngine scoringEngine;

    public EntryService(SadhanaEntryRepository entryRepo, ActivityRepository activityRepo, ScoringEngine scoringEngine) {
        this.entryRepo = entryRepo;
        this.activityRepo = activityRepo;
        this.scoringEngine = scoringEngine;
    }

    @Transactional
    public EntryView upsert(UUID userId, UpsertEntryRequest req) {
        if (req.entryDate().isAfter(LocalDate.now())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Cannot log entries for future dates");
        }
        Map<UUID, Activity> activities = activityRepo.findAll().stream()
                .collect(Collectors.toMap(Activity::getId, Function.identity()));

        SadhanaEntry entry = entryRepo.findByUserIdAndEntryDate(userId, req.entryDate())
                .orElseGet(() -> {
                    SadhanaEntry e = new SadhanaEntry();
                    e.setUserId(userId);
                    e.setEntryDate(req.entryDate());
                    return e;
                });

        entry.setNotes(req.notes());
        entry.getItems().clear();

        BigDecimal total = BigDecimal.ZERO;
        BigDecimal chantingTotal = BigDecimal.ZERO;

        for (ItemInput input : req.items()) {
            Activity act = activities.get(input.activityId());
            if (act == null || !act.isActive()) {
                throw new AppException(HttpStatus.BAD_REQUEST, "Invalid or inactive activity: " + input.activityId());
            }
            BigDecimal pts = scoringEngine.score(act, input.numericValue(), input.booleanValue(), input.timeValue());
            if (act.getCode() != null && act.getCode().startsWith("CHANTING_")) {
                BigDecimal remaining = CHANTING_DAILY_CAP.subtract(chantingTotal).max(BigDecimal.ZERO);
                pts = pts.min(remaining);
                chantingTotal = chantingTotal.add(pts);
            }
            SadhanaEntryItem item = new SadhanaEntryItem();
            item.setEntry(entry);
            item.setActivityId(act.getId());
            item.setNumericValue(input.numericValue());
            item.setBooleanValue(input.booleanValue());
            item.setTimeValue(input.timeValue());
            item.setPointsAwarded(pts);
            entry.getItems().add(item);
            total = total.add(pts);
        }
        entry.setTotalPoints(total);
        SadhanaEntry saved = entryRepo.save(entry);
        return toView(saved);
    }

    @Transactional(readOnly = true)
    public EntryView getByDate(UUID userId, LocalDate date) {
        return entryRepo.findByUserIdAndEntryDate(userId, date).map(this::toView).orElse(null);
    }

    @Transactional(readOnly = true)
    public PageResponse<EntryView> history(UUID userId, LocalDate from, LocalDate to, int page, int size) {
        LocalDate start = from != null ? from : LocalDate.now().minusDays(30);
        LocalDate end = to != null ? to : LocalDate.now();
        return PageResponse.from(entryRepo.findByUserIdAndEntryDateBetweenOrderByEntryDateDesc(
                userId, start, end, PageRequest.of(page, Math.min(size, 100))
        ).map(this::toView));
    }

    @Transactional(readOnly = true)
    public MemberStats stats(UUID userId) {
        List<SadhanaEntry> entries = entryRepo.findByUserIdOrderByEntryDateDesc(userId);
        Set<LocalDate> dates = entries.stream().map(SadhanaEntry::getEntryDate).collect(Collectors.toSet());

        int current = 0;
        LocalDate cursor = LocalDate.now();
        if (!dates.contains(cursor)) cursor = cursor.minusDays(1);
        while (dates.contains(cursor)) {
            current++;
            cursor = cursor.minusDays(1);
        }

        int longest = 0, run = 0;
        List<LocalDate> sorted = dates.stream().sorted().toList();
        for (int i = 0; i < sorted.size(); i++) {
            if (i == 0 || sorted.get(i).equals(sorted.get(i - 1).plusDays(1))) run++;
            else run = 1;
            longest = Math.max(longest, run);
        }

        LocalDate weekAgo = LocalDate.now().minusDays(6);
        LocalDate monthAgo = LocalDate.now().minusDays(29);
        BigDecimal weekly = entries.stream().filter(e -> !e.getEntryDate().isBefore(weekAgo))
                .map(SadhanaEntry::getTotalPoints).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal monthly = entries.stream().filter(e -> !e.getEntryDate().isBefore(monthAgo))
                .map(SadhanaEntry::getTotalPoints).reduce(BigDecimal.ZERO, BigDecimal::add);

        return new MemberStats(current, longest, weekly, monthly, entries.size());
    }

    private EntryView toView(SadhanaEntry e) {
        List<ItemView> items = e.getItems().stream()
                .map(i -> new ItemView(i.getActivityId(), i.getNumericValue(), i.getBooleanValue(), i.getTimeValue(), i.getPointsAwarded()))
                .toList();
        return new EntryView(e.getId(), e.getUserId(), e.getEntryDate(), e.getTotalPoints(), e.getNotes(), items);
    }
}
