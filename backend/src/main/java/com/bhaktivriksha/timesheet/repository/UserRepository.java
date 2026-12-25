package com.bhaktivriksha.timesheet.repository;

import com.bhaktivriksha.timesheet.domain.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    Page<User> findByGroupId(UUID groupId, Pageable pageable);
    List<User> findByGroupIdAndActiveTrue(UUID groupId);
}
