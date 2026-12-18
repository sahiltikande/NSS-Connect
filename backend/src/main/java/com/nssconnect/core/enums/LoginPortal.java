package com.nssconnect.core.enums;

import java.util.EnumSet;
import java.util.Set;

/** The sign-in entry point a user chose. Each portal only admits the roles it is meant for. */
public enum LoginPortal {
    VOLUNTEER(EnumSet.of(Role.VOLUNTEER, Role.GUEST), "Volunteer"),
    STUDENT_HEAD(EnumSet.of(Role.STUDENT_HEAD), "Student Head"),
    PROGRAM_OFFICER(EnumSet.of(Role.PROGRAM_OFFICER), "Program Officer"),
    ADMIN(EnumSet.of(Role.SUPER_ADMIN), "Admin");

    private final Set<Role> roles;
    private final String label;

    LoginPortal(Set<Role> roles, String label) {
        this.roles = roles;
        this.label = label;
    }

    public boolean admits(Role role) {
        return roles.contains(role);
    }

    public String label() {
        return label;
    }

    public static LoginPortal forRole(Role role) {
        for (LoginPortal p : values()) {
            if (p.admits(role)) return p;
        }
        return VOLUNTEER;
    }
}
