package com.nssconnect.core.dto.request;

import com.nssconnect.core.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Admin-created staff account (student head, program officer or admin). Volunteers sign up themselves. */
public record CreateStaffUserDto(
        @NotBlank @Email(message = "Enter a valid email address.") String email,
        @NotNull(message = "Role is required.") Role role,
        @NotBlank @Size(min = 8, max = 32, message = "Password must be 8-32 characters.") String password
) {}
