package com.bhaktivriksha.timesheet.repository;

import com.bhaktivriksha.timesheet.domain.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GroupRepository extends JpaRepository<Group, UUID> {
    List<Group> findByActiveTrueOrderByNameAsc();
    Optional<Group> findByLeaderId(UUID leaderId);
    boolean existsByNameIgnoreCase(String name);
}
