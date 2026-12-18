package com.nssconnect.core.dto.request;

import com.nssconnect.core.enums.AcademicYear;
import com.nssconnect.core.enums.BloodGroup;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequestDto {

    @NotBlank(message = "Email field cannot be blank.")
    @Email(message = "Please supply a valid email topology address.")
    private String email;

    @NotBlank(message = "Security password field is mandatory.")
    @Size(min = 8, max = 32, message = "Password must be between 8 and 32 characters.")
    private String password;

    // NOTE: role is intentionally NOT accepted from the client. Public sign-ups are always VOLUNTEER;
    // elevated roles are assigned by an administrator.

    @NotBlank(message = "Permanent Registration Number (PRN) context required.")
    private String prn;

    @NotBlank(message = "Roll number identification cannot be blank.")
    private String rollNumber;

    @NotBlank(message = "Legal given first name string parameter is missing.")
    private String firstName;

    @NotBlank(message = "Legal family last name context is missing.")
    private String lastName;

    @NotNull(message = "Valid tracking department reference linking ID is required.")
    private Long departmentId;

    @NotNull(message = "Current academic tier assignment tracking index missing.")
    private AcademicYear academicYear;

    @NotBlank(message = "Primary validation callback cellular number parameter missing.")
    private String contactNumber;

    @NotNull(message = "Certified blood grouping selection parameters missing.")
    private BloodGroup bloodGroup;

    @NotBlank(message = "Emergency contact next-of-kin identifier string required.")
    private String emergencyContactName;

    @NotBlank(message = "Emergency contact active direct phone coordinate string required.")
    private String emergencyContactPhone;
    
    private String skills;
}