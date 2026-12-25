package com.bhaktivriksha.timesheet.controller;

import com.bhaktivriksha.timesheet.common.PageResponse;
import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.domain.Group;
import com.bhaktivriksha.timesheet.domain.User;
import com.bhaktivriksha.timesheet.dto.AdminDtos.*;
import com.bhaktivriksha.timesheet.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    private final AdminService adminService;
    public AdminController(AdminService adminService) { this.adminService = adminService; }

    @GetMapping("/users")
    public PageResponse<User> users(@RequestParam(required = false) UUID groupId,
                                    @RequestParam(defaultValue = "0") int page,
                                    @RequestParam(defaultValue = "20") int size) {
        return adminService.listUsers(groupId, page, size);
    }

    @PatchMapping("/users/{id}")
    public User updateUser(@PathVariable UUID id, @RequestBody UpdateUserRequest req) {
        return adminService.updateUser(id, req);
    }

    @GetMapping("/groups")
    public List<Group> groups() { return adminService.listGroups(); }

    @PostMapping("/groups")
    public Group createGroup(@Valid @RequestBody GroupRequest req) { return adminService.createGroup(req); }

    @PutMapping("/groups/{id}")
    public Group updateGroup(@PathVariable UUID id, @Valid @RequestBody GroupRequest req) { return adminService.updateGroup(id, req); }

    @GetMapping("/activities")
    public List<Activity> activities() { return adminService.listActivities(); }

    @PostMapping("/activities")
    public Activity createActivity(@Valid @RequestBody ActivityRequest req) { return adminService.createActivity(req); }

    @PutMapping("/activities/{id}")
    public Activity updateActivity(@PathVariable UUID id, @Valid @RequestBody ActivityRequest req) { return adminService.updateActivity(id, req); }
}
