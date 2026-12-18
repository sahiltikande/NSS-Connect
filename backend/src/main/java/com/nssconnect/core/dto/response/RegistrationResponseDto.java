package com.nssconnect.core.dto.response;

import com.nssconnect.core.enums.AttendanceStatus;
import com.nssconnect.core.enums.RegistrationStatus;

import java.time.LocalDateTime;

public record RegistrationResponseDto(
        Long id,
        Long eventId,
        String eventTitle,
        Long studentId,
        Long studentUserId,
        String studentName,
        String prn,
        String departmentCode,
        RegistrationStatus status,
        LocalDateTime registrationDate,
        /** Attendance for this event, if any (null when the volunteer has not checked in). */
        AttendanceStatus attendanceStatus,
        LocalDateTime checkInTime,
        LocalDateTime checkOutTime,
        boolean certificateIssued
) {}
