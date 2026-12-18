package com.nssconnect.core.dto.request;

import com.nssconnect.core.enums.EventStatus;
import jakarta.validation.constraints.NotNull;

public record EventStatusUpdateDto(@NotNull EventStatus status) {}
