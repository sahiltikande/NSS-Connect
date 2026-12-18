package com.nssconnect.core.service.impl;

import com.nssconnect.core.dto.request.CreateStaffUserDto;
import com.nssconnect.core.dto.response.DepartmentResponseDto;
import com.nssconnect.core.dto.response.PasswordResetDto;
import com.nssconnect.core.dto.response.UserSummaryDto;
import com.nssconnect.core.entity.StudentProfile;
import com.nssconnect.core.entity.User;
import com.nssconnect.core.enums.Role;
import com.nssconnect.core.exception.ResourceNotFoundException;
import com.nssconnect.core.mapper.DtoMapper;
import com.nssconnect.core.repository.DepartmentRepository;
import com.nssconnect.core.repository.StudentProfileRepository;
import com.nssconnect.core.repository.UserRepository;
import com.nssconnect.core.security.CurrentUser;
import com.nssconnect.core.service.interfaces.UserAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserAdminServiceImpl implements UserAdminService {

    private static final String PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final CurrentUser currentUser;

    @Override
    @Transactional(readOnly = true)
    public List<UserSummaryDto> listUsers() {
        Map<Long, StudentProfile> profiles = studentProfileRepository.findAll().stream()
                .collect(Collectors.toMap(sp -> sp.getUser().getId(), Function.identity()));
        return userRepository.findAll(Sort.by("id")).stream()
                .map(u -> {
                    StudentProfile sp = profiles.get(u.getId());
                    return DtoMapper.toUserDto(u, sp != null ? sp.getFirstName() + " " + sp.getLastName() : null);
                })
                .toList();
    }

    @Override
    @Transactional
    public UserSummaryDto createStaffUser(CreateStaffUserDto request) {
        if (request.role() == Role.VOLUNTEER || request.role() == Role.GUEST) {
            throw new IllegalArgumentException("Volunteers create their own accounts through volunteer sign-up.");
        }
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalStateException("An account with this email address already exists.");
        }
        User user = userRepository.save(User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(request.role())
                .isActive(true)
                .isVerified(true)
                .build());
        return DtoMapper.toUserDto(user);
    }

    @Override
    @Transactional
    public UserSummaryDto changeRole(Long userId, Role role) {
        User target = findOther(userId, "You cannot change your own role.");
        target.setRole(role);
        return DtoMapper.toUserDto(target);
    }

    @Override
    @Transactional
    public UserSummaryDto setActive(Long userId, boolean active) {
        User target = findOther(userId, "You cannot deactivate your own account.");
        target.setIsActive(active);
        return DtoMapper.toUserDto(target);
    }

    @Override
    @Transactional
    public PasswordResetDto resetPassword(Long userId) {
        User target = findOther(userId, "Use 'Change password' on your profile to change your own password.");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 12; i++) {
            sb.append(PASSWORD_CHARS.charAt(RANDOM.nextInt(PASSWORD_CHARS.length())));
        }
        String temporary = sb.toString();
        target.setPasswordHash(passwordEncoder.encode(temporary));
        return new PasswordResetDto(target.getEmail(), temporary);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentResponseDto> listDepartments() {
        return departmentRepository.findAll(Sort.by("name")).stream().map(DtoMapper::toDepartmentDto).toList();
    }

    private User findOther(Long id, String selfMessage) {
        User target = userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        if (target.getId().equals(currentUser.get().getId())) {
            throw new IllegalStateException(selfMessage);
        }
        return target;
    }
}
