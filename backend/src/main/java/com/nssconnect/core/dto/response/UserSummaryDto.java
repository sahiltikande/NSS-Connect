package com.nssconnect.core.dto.response;

import com.nssconnect.core.enums.Role;

import java.time.LocalDateTime;

/** displayName is the volunteer's name when a profile exists, otherwise null. */
public record UserSummaryDto(Long id, String email, Role role, Boolean isActive, String displayName, LocalDateTime createdAt) {}
