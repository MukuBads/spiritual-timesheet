package com.bhaktivriksha.timesheet.security;

import com.bhaktivriksha.timesheet.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    private final CookieUtil cookieUtil;
    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthFilter(CookieUtil cookieUtil, JwtService jwtService, UserRepository userRepository) {
        this.cookieUtil = cookieUtil;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        cookieUtil.extractToken(req).ifPresent(token -> {
            try {
                UUID userId = jwtService.parseUserId(token);
                userRepository.findById(userId).filter(u -> u.isActive()).ifPresent(u -> {
                    CustomUserDetails details = CustomUserDetails.from(u);
                    UsernamePasswordAuthenticationToken auth =
                            new UsernamePasswordAuthenticationToken(details, null, details.getAuthorities());
                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(req));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                });
            } catch (Exception ignored) {
                SecurityContextHolder.clearContext();
            }
        });
        chain.doFilter(req, res);
    }
}
