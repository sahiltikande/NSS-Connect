package com.nssconnect.core.dto.response;

import com.nssconnect.core.enums.AcademicYear;
import com.nssconnect.core.enums.BloodGroup;
import com.nssconnect.core.enums.Role;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class VolunteerProfileResponseDto {
    private Long studentId;
    private Long userId;
    private String email;
    private Role role;
    private Boolean isActive;
    private Boolean isVerified;
    private String prn;
    private String rollNumber;
    private String firstName;
    private String lastName;
    private Long departmentId;
    private String departmentName;
    private String departmentCode;
    private AcademicYear academicYear;
    private String contactNumber;
    private BloodGroup bloodGroup;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String profilePictureUrl;
    private String skills;
    private BigDecimal totalHoursAccumulated;
    private Integer totalPointsAccumulated;
    private LocalDateTime createdAt;
}