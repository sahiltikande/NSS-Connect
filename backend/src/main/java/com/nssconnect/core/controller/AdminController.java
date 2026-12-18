package com.nssconnect.core.controller;

import com.nssconnect.core.dto.request.CreateStaffUserDto;
import com.nssconnect.core.dto.request.RoleUpdateDto;
import com.nssconnect.core.dto.response.PasswordResetDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.nssconnect.core.dto.response.DepartmentResponseDto;
import com.nssconnect.core.dto.response.UserSummaryDto;
import com.nssconnect.core.service.interfaces.UserAdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class AdminController {

    private final UserAdminService userAdminService;

    /** Public: needed by the sign-up form. */
    @GetMapping("/departments")
    public List<DepartmentResponseDto> departments() {
        return userAdminService.listDepartments();
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'PROGRAM_OFFICER')")
    public List<UserSummaryDto> users() {
        return userAdminService.listUsers();
    }

    /** Super admin creates a staff account (student head, program officer or another admin). */
    @PostMapping("/users")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<UserSummaryDto> createStaff(@Valid @RequestBody CreateStaffUserDto body) {
        return new ResponseEntity<>(userAdminService.createStaffUser(body), HttpStatus.CREATED);
    }

    /** Sets a random temporary password and returns it once so the admin can pass it on. */
    @PostMapping("/users/{userId}/reset-password")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public PasswordResetDto resetPassword(@PathVariable Long userId) {
        return userAdminService.resetPassword(userId);
    }

    /** Only a super admin can grant or remove elevated roles. */
    @PatchMapping("/users/{userId}/role")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public UserSummaryDto changeRole(@PathVariable Long userId, @Valid @RequestBody RoleUpdateDto body) {
        return userAdminService.changeRole(userId, body.role());
    }

    @PatchMapping("/users/{userId}/active")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public UserSummaryDto setActive(@PathVariable Long userId, @RequestParam boolean value) {
        return userAdminService.setActive(userId, value);
    }
}
