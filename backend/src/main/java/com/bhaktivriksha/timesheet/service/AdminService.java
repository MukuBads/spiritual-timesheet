package com.bhaktivriksha.timesheet.service;

import com.bhaktivriksha.timesheet.common.AppException;
import com.bhaktivriksha.timesheet.common.PageResponse;
import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.Group;
import com.bhaktivriksha.timesheet.domain.User;
import com.bhaktivriksha.timesheet.dto.AdminDtos.*;
import com.bhaktivriksha.timesheet.repository.ActivityRepository;
import com.bhaktivriksha.timesheet.repository.GroupRepository;
import com.bhaktivriksha.timesheet.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class AdminService {
    private final UserRepository userRepo;
    private final GroupRepository groupRepo;
    private final ActivityRepository activityRepo;

    public AdminService(UserRepository userRepo, GroupRepository groupRepo, ActivityRepository activityRepo) {
        this.userRepo = userRepo;
        this.groupRepo = groupRepo;
        this.activityRepo = activityRepo;
    }

    public PageResponse<User> listUsers(UUID groupId, int page, int size) {
        var pr = PageRequest.of(page, Math.min(size, 100));
        return PageResponse.from(groupId == null ? userRepo.findAll(pr) : userRepo.findByGroupId(groupId, pr));
    }

    @Transactional
    public User updateUser(UUID id, UpdateUserRequest req) {
        User u = userRepo.findById(id).orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found"));
        if (req.role() != null) u.setRole(req.role());
        if (req.groupId() != null) u.setGroupId(req.groupId());
        if (req.active() != null) u.setActive(req.active());
        return userRepo.save(u);
    }

    public List<Group> listGroups() { return groupRepo.findAll(); }

    @Transactional
    public Group createGroup(GroupRequest req) {
        if (groupRepo.existsByNameIgnoreCase(req.name())) {
            throw new AppException(HttpStatus.CONFLICT, "Group name already exists");
        }
        Group g = new Group();
        g.setName(req.name().trim());
        g.setDescription(req.description());
        g.setLeaderId(req.leaderId());
        g.setActive(req.active() == null || req.active());
        return groupRepo.save(g);
    }

    @Transactional
    public Group updateGroup(UUID id, GroupRequest req) {
        Group g = groupRepo.findById(id).orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Group not found"));
        g.setName(req.name().trim());
        g.setDescription(req.description());
        g.setLeaderId(req.leaderId());
        if (req.active() != null) g.setActive(req.active());
        return groupRepo.save(g);
    }

    public List<Activity> listActivities() { return activityRepo.findAllByOrderByDisplayOrderAsc(); }

    @Transactional
    public Activity createActivity(ActivityRequest req) {
        if (activityRepo.existsByCodeIgnoreCase(req.code())) {
            throw new AppException(HttpStatus.CONFLICT, "Activity code already exists");
        }
        Activity a = new Activity();
        applyActivity(a, req);
        return activityRepo.save(a);
    }

    @Transactional
    public Activity updateActivity(UUID id, ActivityRequest req) {
        Activity a = activityRepo.findById(id).orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Activity not found"));
        applyActivity(a, req);
        return activityRepo.save(a);
    }

    private void applyActivity(Activity a, ActivityRequest req) {
        a.setCode(req.code().trim().toUpperCase());
        a.setName(req.name().trim());
        a.setUnit(req.unit().trim());
        a.setScoringType(req.scoringType());
        a.setScoringConfig(req.scoringConfig());
        a.setMaxPoints(req.maxPoints());
        if (req.active() != null) a.setActive(req.active());
        if (req.displayOrder() != null) a.setDisplayOrder(req.displayOrder());
    }
}
