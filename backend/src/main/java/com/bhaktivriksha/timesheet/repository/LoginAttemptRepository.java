package com.bhaktivriksha.timesheet.repository;

import com.bhaktivriksha.timesheet.domain.LoginAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.UUID;

public interface LoginAttemptRepository extends JpaRepository<LoginAttempt, UUID> {
    long countByEmailIgnoreCaseAndSucceededFalseAndAttemptedAtAfter(String email, Instant after);
}
