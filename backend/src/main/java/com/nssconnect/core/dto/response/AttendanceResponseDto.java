package com.nssconnect.core.dto.response;

import com.nssconnect.core.enums.AttendanceStatus;

import java.math.BigDecimal;

public record AttendanceResponseDto(
        Long attendanceId,
        String scanStatus,
        AttendanceStatus attendanceStatus,
        BigDecimal hoursEarned,
        int pointsEarned
) {}
