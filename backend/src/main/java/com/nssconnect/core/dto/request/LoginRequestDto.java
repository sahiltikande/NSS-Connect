package com.nssconnect.core.dto.request;

import com.nssconnect.core.enums.LoginPortal;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequestDto {
    @NotBlank(message = "Email is required.")
    @Email(message = "Enter a valid email address.")
    private String email;

    @NotBlank(message = "Password is required.")
    private String password;

    /** Optional: the sign-in portal used. When given, the account's role must belong to it. */
    private LoginPortal portal;
}
