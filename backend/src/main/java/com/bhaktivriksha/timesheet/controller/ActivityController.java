package com.bhaktivriksha.timesheet.controller;

import com.bhaktivriksha.timesheet.domain.Activity;
import com.bhaktivriksha.timesheet.repository.ActivityRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/v1/activities")
public class ActivityController {
    private final ActivityRepository repo;
    public ActivityController(ActivityRepository repo) { this.repo = repo; }

    @GetMapping
    public List<Activity> listActive() {
        return repo.findByActiveTrueOrderByDisplayOrderAsc();
    }
}
