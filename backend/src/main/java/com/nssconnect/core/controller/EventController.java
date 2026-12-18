package com.nssconnect.core.controller;

import com.nssconnect.core.dto.request.EventRequestDto;
import com.nssconnect.core.dto.request.EventStatusUpdateDto;
import com.nssconnect.core.dto.response.EventResponseDto;
import com.nssconnect.core.dto.response.RegistrationResponseDto;
import com.nssconnect.core.security.CurrentUser;
import com.nssconnect.core.service.interfaces.EventRegistrationService;
import com.nssconnect.core.service.interfaces.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;
    private final EventRegistrationService registrationService;
    private final CurrentUser currentUser;

    /** Staff see every event; volunteers see published, ongoing and completed events. */
    @GetMapping
    public List<EventResponseDto> list() {
        return eventService.list();
    }

    @GetMapping("/{eventId}")
    public EventResponseDto get(@PathVariable Long eventId) {
        return eventService.get(eventId);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PROGRAM_OFFICER', 'SUPER_ADMIN')")
    public ResponseEntity<EventResponseDto> create(@Valid @RequestBody EventRequestDto request) {
        return new ResponseEntity<>(eventService.create(request), HttpStatus.CREATED);
    }

    @PutMapping("/{eventId}")
    @PreAuthorize("hasAnyRole('PROGRAM_OFFICER', 'SUPER_ADMIN')")
    public EventResponseDto update(@PathVariable Long eventId, @Valid @RequestBody EventRequestDto request) {
        return eventService.update(eventId, request);
    }

    @PatchMapping("/{eventId}/status")
    @PreAuthorize("hasAnyRole('PROGRAM_OFFICER', 'SUPER_ADMIN')")
    public EventResponseDto updateStatus(@PathVariable Long eventId, @Valid @RequestBody EventStatusUpdateDto body) {
        return eventService.updateStatus(eventId, body.status());
    }

    /** The logged-in volunteer registers for the event (approved, or waitlisted when full). */
    @PostMapping("/{eventId}/registrations")
    public ResponseEntity<RegistrationResponseDto> register(@PathVariable Long eventId) {
        return new ResponseEntity<>(registrationService.registerVolunteer(eventId, currentUser.get().getId()), HttpStatus.CREATED);
    }

    /** The logged-in volunteer cancels their own registration. */
    @DeleteMapping("/{eventId}/registrations/me")
    public ResponseEntity<Void> cancel(@PathVariable Long eventId) {
        registrationService.cancelRegistration(eventId, currentUser.get().getId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{eventId}/registrations")
    @PreAuthorize("hasAnyRole('PROGRAM_OFFICER', 'SUPER_ADMIN', 'STUDENT_HEAD')")
    public List<RegistrationResponseDto> registrations(@PathVariable Long eventId) {
        return registrationService.listForEvent(eventId);
    }
}
