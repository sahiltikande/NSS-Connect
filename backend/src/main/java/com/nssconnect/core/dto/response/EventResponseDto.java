package com.nssconnect.core.dto.response;

import com.nssconnect.core.enums.EventCategory;
import com.nssconnect.core.enums.EventStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record EventResponseDto(
        Long id,
        String title,
        String description,
        EventCategory category,
        EventStatus status,
        String venue,
        LocalDateTime startDate,
        LocalDateTime endDate,
        Integer capacity,
        long approvedCount,
        BigDecimal allocatedHours,
        Integer allocatedPoints,
        String requiredSkills,
        String bannerUrl,
        String createdByEmail,
        /** Registration status of the calling volunteer for this event, or null. */
        String myRegistrationStatus
) {}
