package com.nssconnect.core.mapper;

import com.nssconnect.core.dto.response.*;
import com.nssconnect.core.entity.*;

/** Hand-written entity -> DTO conversions. Call inside a transaction so lazy relations can load. */
public final class DtoMapper {

    private DtoMapper() {}

    public static EventResponseDto toEventDto(Event e, long approvedCount, String myRegistrationStatus) {
        return new EventResponseDto(
                e.getId(), e.getTitle(), e.getDescription(), e.getCategory(), e.getStatus(), e.getVenue(),
                e.getStartDate(), e.getEndDate(), e.getCapacity(), approvedCount,
                e.getAllocatedHours(), e.getAllocatedPoints(), e.getRequiredSkills(), e.getBannerUrl(),
                e.getCreatedBy() != null ? e.getCreatedBy().getEmail() : null,
                myRegistrationStatus);
    }

    public static RegistrationResponseDto toRegistrationDto(EventRegistration r) {
        return toRegistrationDto(r, null, false);
    }

    public static RegistrationResponseDto toRegistrationDto(EventRegistration r, Attendance a, boolean certificateIssued) {
        StudentProfile s = r.getStudent();
        return new RegistrationResponseDto(
                r.getId(), r.getEvent().getId(), r.getEvent().getTitle(),
                s.getId(), s.getUser().getId(), s.getFirstName() + " " + s.getLastName(), s.getPrn(),
                s.getDepartment() != null ? s.getDepartment().getCode() : null,
                r.getStatus(), r.getRegistrationDate(),
                a != null ? a.getStatus() : null,
                a != null ? a.getCheckInTime() : null,
                a != null ? a.getCheckOutTime() : null,
                certificateIssued);
    }

    public static CertificateResponseDto toCertificateDto(Certificate c, boolean valid) {
        StudentProfile s = c.getStudent();
        return new CertificateResponseDto(
                c.getCertificateUuid(), s.getFirstName() + " " + s.getLastName(), s.getPrn(),
                c.getEvent().getTitle(), c.getPdfUrl(), c.getCreatedAt(), valid);
    }

    public static UserSummaryDto toUserDto(User u) {
        return toUserDto(u, null);
    }

    public static UserSummaryDto toUserDto(User u, String displayName) {
        return new UserSummaryDto(u.getId(), u.getEmail(), u.getRole(), u.getIsActive(), displayName, u.getCreatedAt());
    }

    public static DepartmentResponseDto toDepartmentDto(Department d) {
        return new DepartmentResponseDto(d.getId(), d.getName(), d.getCode());
    }
}
