package com.nssconnect.core.service.interfaces;

import com.nssconnect.core.dto.request.CreateStaffUserDto;
import com.nssconnect.core.dto.response.DepartmentResponseDto;
import com.nssconnect.core.dto.response.PasswordResetDto;
import com.nssconnect.core.dto.response.UserSummaryDto;
import com.nssconnect.core.enums.Role;

import java.util.List;

public interface UserAdminService {
    List<UserSummaryDto> listUsers();
    UserSummaryDto createStaffUser(CreateStaffUserDto request);
    UserSummaryDto changeRole(Long userId, Role role);
    UserSummaryDto setActive(Long userId, boolean active);
    PasswordResetDto resetPassword(Long userId);
    List<DepartmentResponseDto> listDepartments();
}
