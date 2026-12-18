package com.nssconnect.core.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Fields a volunteer may edit on their own profile. */
public record ProfileUpdateDto(
        @NotBlank(message = "Phone is required.") @Size(max = 15) String contactNumber,
        @NotBlank(message = "Emergency contact name is required.") @Size(max = 100) String emergencyContactName,
        @NotBlank(message = "Emergency contact phone is required.") @Size(max = 15) String emergencyContactPhone,
        String skills
) {}
