package com.nssconnect.core.service.interfaces;

import com.nssconnect.core.dto.response.RegistrationResponseDto;
import com.nssconnect.core.enums.RegistrationStatus;

import java.util.List;

public interface EventRegistrationService {
    RegistrationResponseDto registerVolunteer(Long eventId, Long studentUserId);
    RegistrationResponseDto processOfficerWorkflow(Long registrationId, RegistrationStatus targetAction);
    void cancelRegistration(Long eventId, Long studentUserId);
    List<RegistrationResponseDto> listForEvent(Long eventId);
    List<RegistrationResponseDto> listForUser(Long userId);
}
