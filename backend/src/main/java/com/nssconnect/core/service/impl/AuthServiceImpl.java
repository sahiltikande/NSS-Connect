package com.nssconnect.core.service.impl;

import com.nssconnect.core.dto.request.ChangePasswordDto;
import com.nssconnect.core.dto.request.LoginRequestDto;
import com.nssconnect.core.dto.request.ProfileUpdateDto;
import com.nssconnect.core.enums.LoginPortal;
import com.nssconnect.core.exception.WrongPortalException;
import com.nssconnect.core.dto.request.RegisterRequestDto;
import com.nssconnect.core.dto.response.AuthResponseDto;
import com.nssconnect.core.dto.response.MeResponseDto;
import com.nssconnect.core.dto.response.VolunteerProfileResponseDto;
import com.nssconnect.core.entity.Department;
import com.nssconnect.core.entity.StudentProfile;
import com.nssconnect.core.entity.User;
import com.nssconnect.core.exception.ResourceNotFoundException;
import com.nssconnect.core.mapper.VolunteerMapper;
import com.nssconnect.core.repository.DepartmentRepository;
import com.nssconnect.core.repository.StudentProfileRepository;
import com.nssconnect.core.repository.UserRepository;
import com.nssconnect.core.security.CurrentUser;
import com.nssconnect.core.security.JwtTokenProvider;
import com.nssconnect.core.service.interfaces.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final VolunteerMapper volunteerMapper;
    private final CurrentUser currentUser;

    @Override
    @Transactional
    public VolunteerProfileResponseDto registerVolunteer(RegisterRequestDto request) {
        String email = request.getEmail().trim().toLowerCase();
        request.setEmail(email);

        if (userRepository.existsByEmail(email)) {
            throw new IllegalStateException("An account with this email address already exists.");
        }
        if (studentProfileRepository.findByPrn(request.getPrn()).isPresent()) {
            throw new IllegalStateException("A volunteer profile with this PRN already exists.");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        User user = volunteerMapper.toUserEntity(request); // role is always VOLUNTEER
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        User savedUser = userRepository.save(user);

        StudentProfile profile = volunteerMapper.toStudentProfileEntity(request);
        profile.setUser(savedUser);
        profile.setDepartment(department);
        StudentProfile savedProfile = studentProfileRepository.save(profile);

        return volunteerMapper.toResponseDto(savedProfile);
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponseDto login(LoginRequestDto request) {
        String email = request.getEmail().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword()));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        LoginPortal portal = request.getPortal();
        if (portal != null && !portal.admits(user.getRole())) {
            LoginPortal correct = LoginPortal.forRole(user.getRole());
            throw new WrongPortalException("This is a " + correct.label() + " account. Please use the "
                    + correct.label() + " sign-in.", correct.name());
        }

        String token = jwtTokenProvider.generateToken(authentication);

        return new AuthResponseDto(token, "Bearer", user.getEmail(), user.getRole().name());
    }

    @Override
    @Transactional(readOnly = true)
    public MeResponseDto me() {
        User user = currentUser.get();
        VolunteerProfileResponseDto profile = studentProfileRepository.findByUserId(user.getId())
                .map(volunteerMapper::toResponseDto)
                .orElse(null);
        return new MeResponseDto(user.getId(), user.getEmail(), user.getRole(), profile);
    }

    @Override
    @Transactional
    public void changePassword(ChangePasswordDto request) {
        User user = currentUser.get();
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Your current password is incorrect.");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw new IllegalArgumentException("The new password must be different from the current one.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
    }

    @Override
    @Transactional
    public MeResponseDto updateProfile(ProfileUpdateDto request) {
        User user = currentUser.get();
        StudentProfile profile = studentProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new IllegalStateException("Only volunteer accounts have an editable profile."));
        profile.setContactNumber(request.contactNumber().trim());
        profile.setEmergencyContactName(request.emergencyContactName().trim());
        profile.setEmergencyContactPhone(request.emergencyContactPhone().trim());
        profile.setSkills(request.skills() == null || request.skills().isBlank() ? null : request.skills().trim());
        return new MeResponseDto(user.getId(), user.getEmail(), user.getRole(), volunteerMapper.toResponseDto(profile));
    }
}
