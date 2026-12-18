package com.nssconnect.core.dto.request;

import com.nssconnect.core.enums.Role;
import jakarta.validation.constraints.NotNull;

public record RoleUpdateDto(@NotNull Role role) {}
