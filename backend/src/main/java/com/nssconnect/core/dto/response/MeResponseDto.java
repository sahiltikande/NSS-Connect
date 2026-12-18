package com.nssconnect.core.dto.response;

import com.nssconnect.core.enums.Role;

/** The logged-in user; profile is null for staff accounts without a volunteer profile. */
public record MeResponseDto(Long userId, String email, Role role, VolunteerProfileResponseDto profile) {}
