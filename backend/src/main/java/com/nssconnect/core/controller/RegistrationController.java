package com.nssconnect.core.controller;

import com.nssconnect.core.dto.request.RegistrationDecisionDto;
import com.nssconnect.core.dto.response.RegistrationResponseDto;
import com.nssconnect.core.security.CurrentUser;
import com.nssconnect.core.service.interfaces.EventRegistrationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/registrations")
@RequiredArgsConstructor
public class RegistrationController {

    private final EventRegistrationService registrationService;
    private final CurrentUser currentUser;

    @GetMapping("/me")
    public List<RegistrationResponseDto> mine() {
        return registrationService.listForUser(currentUser.get().getId());
    }

    /** Officer approves or rejects a registration. */
    @PatchMapping("/{registrationId}")
    @PreAuthorize("hasAnyRole('PROGRAM_OFFICER', 'SUPER_ADMIN')")
    public RegistrationResponseDto decide(@PathVariable Long registrationId, @Valid @RequestBody RegistrationDecisionDto body) {
        return registrationService.processOfficerWorkflow(registrationId, body.status());
    }
}
