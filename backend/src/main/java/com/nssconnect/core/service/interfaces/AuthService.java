package com.nssconnect.core.service.interfaces;

import com.nssconnect.core.dto.request.ChangePasswordDto;
import com.nssconnect.core.dto.request.LoginRequestDto;
import com.nssconnect.core.dto.request.ProfileUpdateDto;
import com.nssconnect.core.dto.request.RegisterRequestDto;
import com.nssconnect.core.dto.response.AuthResponseDto;
import com.nssconnect.core.dto.response.MeResponseDto;
import com.nssconnect.core.dto.response.VolunteerProfileResponseDto;

public interface AuthService {
    VolunteerProfileResponseDto registerVolunteer(RegisterRequestDto request);
    AuthResponseDto login(LoginRequestDto request);
    MeResponseDto me();
    void changePassword(ChangePasswordDto request);
    MeResponseDto updateProfile(ProfileUpdateDto request);
}
