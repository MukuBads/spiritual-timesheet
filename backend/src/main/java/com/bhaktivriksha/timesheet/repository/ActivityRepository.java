package com.bhaktivriksha.timesheet.repository;

import com.bhaktivriksha.timesheet.domain.Activity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ActivityRepository extends JpaRepository<Activity, UUID> {
    List<Activity> findByActiveTrueOrderByDisplayOrderAsc();
    List<Activity> findAllByOrderByDisplayOrderAsc();
    boolean existsByCodeIgnoreCase(String code);
}
