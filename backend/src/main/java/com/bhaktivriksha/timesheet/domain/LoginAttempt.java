package com.bhaktivriksha.timesheet.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "login_attempts")
public class LoginAttempt {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String email;

    @Column(name = "ip_address", nullable = false, length = 64)
    private String ipAddress;

    @Column(nullable = false)
    private boolean succeeded;

    @Column(name = "attempted_at", nullable = false)
    private Instant attemptedAt = Instant.now();

    public LoginAttempt() {}

    public LoginAttempt(String email, String ipAddress, boolean succeeded) {
        this.email = email;
        this.ipAddress = ipAddress;
        this.succeeded = succeeded;
        this.attemptedAt = Instant.now();
    }
}
