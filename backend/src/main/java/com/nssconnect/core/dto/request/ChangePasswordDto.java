package com.nssconnect.core.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordDto(
        @NotBlank(message = "Current password is required.") String currentPassword,
        @NotBlank @Size(min = 8, max = 32, message = "New password must be 8-32 characters.") String newPassword
) {}
