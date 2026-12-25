package com.bhaktivriksha.timesheet.controller;

import com.bhaktivriksha.timesheet.dto.AuthDtos.*;
import com.bhaktivriksha.timesheet.security.CookieUtil;
import com.bhaktivriksha.timesheet.security.CustomUserDetails;
import com.bhaktivriksha.timesheet.security.JwtService;
import com.bhaktivriksha.timesheet.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService authService;
    private final CookieUtil cookieUtil;
    private final JwtService jwtService;

    public AuthController(AuthService authService, CookieUtil cookieUtil, JwtService jwtService) {
        this.authService = authService;
        this.cookieUtil = cookieUtil;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<UserProfile> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(req));
    }

    @PostMapping("/login")
    public ResponseEntity<UserProfile> login(@Valid @RequestBody LoginRequest req, HttpServletRequest httpReq) {
        var result = authService.login(req, httpReq.getRemoteAddr());
        var cookie = cookieUtil.createAuthCookie(result.token(), jwtService.getExpirationSeconds());
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, cookie.toString()).body(result.profile());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookieUtil.clearAuthCookie().toString())
                .build();
    }

    @GetMapping("/me")
    public UserProfile me(@AuthenticationPrincipal CustomUserDetails user) {
        return new UserProfile(user.id(), user.email(), user.fullName(), user.role(), user.groupId());
    }

    @GetMapping("/groups")
    public List<GroupOption> groups() {
        return authService.activeGroups();
    }
}
