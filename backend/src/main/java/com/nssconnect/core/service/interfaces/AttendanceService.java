package com.nssconnect.core.service.interfaces;

import com.nssconnect.core.dto.response.AttendanceResponseDto;

public interface AttendanceService {
    /** First scan checks the volunteer in, the second scan checks them out and awards hours/points. */
    AttendanceResponseDto processQrCheckIn(Long eventId, Long studentUserId);
}
