package com.nssconnect.core.controller;

import com.nssconnect.core.dto.response.AttendanceResponseDto;
import com.nssconnect.core.service.interfaces.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    /**
     * First scan = check-in, second scan = check-out.
     * Staff may scan any volunteer; volunteers may only scan themselves (enforced in the service).
     */
    @PostMapping("/scan")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PROGRAM_OFFICER', 'STUDENT_HEAD', 'VOLUNTEER')")
    public ResponseEntity<AttendanceResponseDto> scanQrCode(@RequestParam("eventId") Long eventId,
                                                            @RequestParam("studentUserId") Long studentUserId) {
        return ResponseEntity.ok(attendanceService.processQrCheckIn(eventId, studentUserId));
    }
}
