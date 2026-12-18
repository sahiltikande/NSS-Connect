package com.nssconnect.core.dto.response;

public record PasswordResetDto(String email, String temporaryPassword) {}
