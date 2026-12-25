package com.bhaktivriksha.timesheet.security;

import com.bhaktivriksha.timesheet.common.AppException;
import com.bhaktivriksha.timesheet.domain.LoginAttempt;
import com.bhaktivriksha.timesheet.repository.LoginAttemptRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class LoginRateLimiterService {
    private final LoginAttemptRepository repo;
    private final int maxAttempts;
    private final int windowMinutes;

    public LoginRateLimiterService(
            LoginAttemptRepository repo,
            @Value("${app.security.rate-limit.max-attempts:5}") int maxAttempts,
            @Value("${app.security.rate-limit.window-minutes:15}") int windowMinutes) {
        this.repo = repo;
        this.maxAttempts = maxAttempts;
        this.windowMinutes = windowMinutes;
    }

    public void checkAllowed(String email) {
        Instant cutoff = Instant.now().minus(windowMinutes, ChronoUnit.MINUTES);
        long failures = repo.countByEmailIgnoreCaseAndSucceededFalseAndAttemptedAtAfter(email, cutoff);
        if (failures >= maxAttempts) {
            throw new AppException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed login attempts. Try again in " + windowMinutes + " minutes.");
        }
    }

    public void record(String email, String ip, boolean succeeded) {
        repo.save(new LoginAttempt(email.toLowerCase(), ip == null ? "unknown" : ip, succeeded));
    }
}
