package com.nssconnect.core.dto.request;

import com.nssconnect.core.enums.EventCategory;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record EventRequestDto(
        @NotBlank @Size(max = 200) String title,
        @NotBlank String description,
        @NotNull EventCategory category,
        @NotBlank @Size(max = 255) String venue,
        @NotNull LocalDateTime startDate,
        @NotNull LocalDateTime endDate,
        @NotNull @Min(1) Integer capacity,
        @NotNull @DecimalMin("0.0") @DecimalMax("99.99") BigDecimal allocatedHours,
        @NotNull @Min(0) Integer allocatedPoints,
        @Size(max = 255) String requiredSkills,
        @Size(max = 512) String bannerUrl,
        /** If true the event is published immediately; otherwise it is saved as DRAFT. */
        Boolean publish
) {}
