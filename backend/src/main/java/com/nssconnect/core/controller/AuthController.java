package com.nssconnect.core.controller;

import com.nssconnect.core.dto.request.ChangePasswordDto;
import com.nssconnect.core.dto.request.LoginRequestDto;
import com.nssconnect.core.dto.request.ProfileUpdateDto;
import com.nssconnect.core.dto.request.RegisterRequestDto;
import com.nssconnect.core.dto.response.AuthResponseDto;
import com.nssconnect.core.dto.response.MeResponseDto;
import com.nssconnect.core.dto.response.VolunteerProfileResponseDto;
import com.nssconnect.core.service.interfaces.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /** Public volunteer sign-up. The account always gets the VOLUNTEER role. */
    @PostMapping("/register")
    public ResponseEntity<VolunteerProfileResponseDto> registerVolunteer(@Valid @RequestBody RegisterRequestDto requestDto) {
        return new ResponseEntity<>(authService.registerVolunteer(requestDto), HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@Valid @RequestBody LoginRequestDto requestDto) {
        return ResponseEntity.ok(authService.login(requestDto));
    }

    /** The logged-in user and, for volunteers, their profile with accumulated hours and points. */
    @GetMapping("/me")
    public MeResponseDto me() {
        return authService.me();
    }

    @PostMapping("/change-password")
    public ResponseEntity<Void> changePassword(@Valid @RequestBody ChangePasswordDto request) {
        authService.changePassword(request);
        return ResponseEntity.noContent().build();
    }

    /** Volunteers update their own contact details and skills. */
    @PutMapping("/me/profile")
    public MeResponseDto updateProfile(@Valid @RequestBody ProfileUpdateDto request) {
        return authService.updateProfile(request);
    }
}
