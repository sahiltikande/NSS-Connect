package com.nssconnect.core.dto.request;

import com.nssconnect.core.enums.RegistrationStatus;
import jakarta.validation.constraints.NotNull;

/** Officer decision on a registration: APPROVED or REJECTED. */
public record RegistrationDecisionDto(@NotNull RegistrationStatus status) {}
