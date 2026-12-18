package com.nssconnect.core.security;

import com.nssconnect.core.entity.User;
import com.nssconnect.core.enums.Role;
import com.nssconnect.core.exception.ResourceNotFoundException;
import com.nssconnect.core.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.EnumSet;
import java.util.Set;

/** Helper for looking up the user making the current request. */
@Component
@RequiredArgsConstructor
public class CurrentUser {

    private static final Set<Role> STAFF_ROLES = EnumSet.of(Role.SUPER_ADMIN, Role.PROGRAM_OFFICER, Role.STUDENT_HEAD);

    private final UserRepository userRepository;

    public User get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new org.springframework.security.authentication.AuthenticationCredentialsNotFoundException("Not logged in.");
        }
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", auth.getName()));
    }

    public static boolean isStaff(User user) {
        return STAFF_ROLES.contains(user.getRole());
    }
}
