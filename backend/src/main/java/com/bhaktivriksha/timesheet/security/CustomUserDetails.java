package com.bhaktivriksha.timesheet.security;

import com.bhaktivriksha.timesheet.domain.Role;
import com.bhaktivriksha.timesheet.domain.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public record CustomUserDetails(
        UUID id,
        String email,
        String passwordHash,
        String fullName,
        Role role,
        UUID groupId,
        boolean active
) implements UserDetails {
    public static CustomUserDetails from(User u) {
        return new CustomUserDetails(u.getId(), u.getEmail(), u.getPasswordHash(), u.getFullName(), u.getRole(), u.getGroupId(), u.isActive());
    }
    @Override public Collection<? extends GrantedAuthority> getAuthorities() { return List.of(new SimpleGrantedAuthority("ROLE_" + role.name())); }
    @Override public String getPassword() { return passwordHash; }
    @Override public String getUsername() { return email; }
    @Override public boolean isEnabled() { return active; }
}
