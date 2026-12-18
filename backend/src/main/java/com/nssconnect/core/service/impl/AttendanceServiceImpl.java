package com.nssconnect.core.service.impl;

import com.nssconnect.core.dto.response.AttendanceResponseDto;
import com.nssconnect.core.entity.Attendance;
import com.nssconnect.core.entity.Event;
import com.nssconnect.core.entity.StudentProfile;
import com.nssconnect.core.entity.User;
import com.nssconnect.core.enums.AttendanceStatus;
import com.nssconnect.core.enums.EventStatus;
import com.nssconnect.core.enums.RegistrationStatus;
import com.nssconnect.core.exception.ResourceNotFoundException;
import com.nssconnect.core.repository.AttendanceRepository;
import com.nssconnect.core.repository.EventRegistrationRepository;
import com.nssconnect.core.repository.EventRepository;
import com.nssconnect.core.repository.StudentProfileRepository;
import com.nssconnect.core.security.CurrentUser;
import com.nssconnect.core.service.interfaces.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AttendanceServiceImpl implements AttendanceService {

    /** Arriving more than this many minutes after the start time is recorded as LATE. */
    private static final int LATE_GRACE_MINUTES = 15;

    private final AttendanceRepository attendanceRepository;
    private final EventRepository eventRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final EventRegistrationRepository registrationRepository;
    private final CurrentUser currentUser;

    @Override
    @Transactional
    public AttendanceResponseDto processQrCheckIn(Long eventId, Long studentUserId) {
        User caller = currentUser.get();
        // Volunteers may only scan themselves; officers and student heads may scan anyone.
        if (!CurrentUser.isStaff(caller) && !caller.getId().equals(studentUserId)) {
            throw new AccessDeniedException("Volunteers can only record their own attendance.");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", eventId));
        if (event.getStatus() != EventStatus.PUBLISHED && event.getStatus() != EventStatus.ONGOING) {
            throw new IllegalStateException("Attendance can only be recorded for published or ongoing events.");
        }

        StudentProfile student = studentProfileRepository.findByUserId(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile", "userId", studentUserId));

        boolean approved = registrationRepository.findByEventIdAndStudentId(eventId, student.getId())
                .map(r -> r.getStatus() == RegistrationStatus.APPROVED)
                .orElse(false);
        if (!approved) {
            throw new IllegalStateException("This volunteer does not have an approved registration for the event.");
        }

        LocalDateTime now = LocalDateTime.now();
        var existing = attendanceRepository.findByEventIdAndStudentId(eventId, student.getId());

        if (existing.isPresent()) {
            return checkOut(existing.get(), event, student, now);
        }

        Attendance attendance = Attendance.builder()
                .event(event)
                .student(student)
                .checkInTime(now)
                .status(now.isAfter(event.getStartDate().plusMinutes(LATE_GRACE_MINUTES))
                        ? AttendanceStatus.LATE : AttendanceStatus.PRESENT)
                .hoursEarned(BigDecimal.ZERO)
                .pointsEarned(0)
                .build();

        Attendance saved = attendanceRepository.save(attendance);
        return new AttendanceResponseDto(saved.getId(), "CHECK_IN_SUCCESS", saved.getStatus(), BigDecimal.ZERO, 0);
    }

    private AttendanceResponseDto checkOut(Attendance attendance, Event event, StudentProfile student, LocalDateTime now) {
        if (attendance.getCheckOutTime() != null) {
            throw new IllegalStateException("This volunteer has already checked out of the event.");
        }

        attendance.setCheckOutTime(now);
        long minutes = Duration.between(attendance.getCheckInTime(), now).toMinutes();
        BigDecimal workedHours = BigDecimal.valueOf(minutes).divide(BigDecimal.valueOf(60), 2, RoundingMode.DOWN);
        // Never award more hours than the event allows
        BigDecimal finalHours = workedHours.min(event.getAllocatedHours());

        attendance.setHoursEarned(finalHours);
        attendance.setPointsEarned(event.getAllocatedPoints());
        // Status (PRESENT / LATE) is kept from check-in so late arrivals stay visible in reports.

        student.setTotalHoursAccumulated(student.getTotalHoursAccumulated().add(finalHours));
        student.setTotalPointsAccumulated(student.getTotalPointsAccumulated() + event.getAllocatedPoints());

        return new AttendanceResponseDto(attendance.getId(), "CHECK_OUT_SUCCESS", attendance.getStatus(),
                finalHours, event.getAllocatedPoints());
    }
}
