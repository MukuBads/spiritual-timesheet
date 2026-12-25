package com.bhaktivriksha.timesheet.service;

import com.bhaktivriksha.timesheet.common.AppException;
import com.bhaktivriksha.timesheet.domain.Role;
import com.bhaktivriksha.timesheet.domain.User;
import com.bhaktivriksha.timesheet.dto.AuthDtos.*;
import com.bhaktivriksha.timesheet.repository.GroupRepository;
import com.bhaktivriksha.timesheet.repository.UserRepository;
import com.bhaktivriksha.timesheet.security.CustomUserDetails;
import com.bhaktivriksha.timesheet.security.JwtService;
import com.bhaktivriksha.timesheet.security.LoginRateLimiterService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {
    private final UserRepository userRepo;
    private final GroupRepository groupRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final LoginRateLimiterService rateLimiter;

    public AuthService(UserRepository userRepo, GroupRepository groupRepo, PasswordEncoder encoder,
                       JwtService jwtService, LoginRateLimiterService rateLimiter) {
        this.userRepo = userRepo;
        this.groupRepo = groupRepo;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.rateLimiter = rateLimiter;
    }

    @Transactional
    public UserProfile register(RegisterRequest req) {
        if (userRepo.existsByEmailIgnoreCase(req.email())) {
            throw new AppException(HttpStatus.CONFLICT, "Email already registered");
        }
        if (req.groupId() != null && !groupRepo.existsById(req.groupId())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Selected group does not exist");
        }
        User u = new User();
        u.setEmail(req.email().trim().toLowerCase());
        u.setPasswordHash(encoder.encode(req.password()));
        u.setFullName(req.fullName().trim());
        u.setRole(Role.MEMBER);
        u.setGroupId(req.groupId());
        userRepo.save(u);
        return toProfile(u);
    }

    public record LoginResult(String token, UserProfile profile) {}

    public LoginResult login(LoginRequest req, String ip) {
        String email = req.email().trim().toLowerCase();
        rateLimiter.checkAllowed(email);

        User u = userRepo.findByEmailIgnoreCase(email).orElse(null);
        if (u == null || !u.isActive() || !encoder.matches(req.password(), u.getPasswordHash())) {
            rateLimiter.record(email, ip, false);
            throw new AppException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        rateLimiter.record(email, ip, true);
        String token = jwtService.generateToken(CustomUserDetails.from(u));
        return new LoginResult(token, toProfile(u));
    }

    public List<GroupOption> activeGroups() {
        return groupRepo.findByActiveTrueOrderByNameAsc().stream()
                .map(g -> new GroupOption(g.getId(), g.getName(), g.getDescription()))
                .toList();
    }

    public UserProfile toProfile(User u) {
        return new UserProfile(u.getId(), u.getEmail(), u.getFullName(), u.getRole(), u.getGroupId());
    }
}
