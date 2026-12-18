package com.nssconnect.core.service.impl;

import com.nssconnect.core.dto.response.RegistrationResponseDto;
import com.nssconnect.core.entity.Event;
import com.nssconnect.core.entity.EventRegistration;
import com.nssconnect.core.entity.StudentProfile;
import com.nssconnect.core.enums.EventStatus;
import com.nssconnect.core.enums.RegistrationStatus;
import com.nssconnect.core.exception.ResourceNotFoundException;
import com.nssconnect.core.mapper.DtoMapper;
import com.nssconnect.core.entity.Attendance;
import com.nssconnect.core.repository.AttendanceRepository;
import com.nssconnect.core.repository.CertificateRepository;
import com.nssconnect.core.repository.EventRegistrationRepository;
import com.nssconnect.core.repository.EventRepository;
import com.nssconnect.core.repository.StudentProfileRepository;
import com.nssconnect.core.service.interfaces.EventRegistrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventRegistrationServiceImpl implements EventRegistrationService {

    private final EventRepository eventRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final EventRegistrationRepository registrationRepository;
    private final AttendanceRepository attendanceRepository;
    private final CertificateRepository certificateRepository;

    @Override
    @Transactional
    public RegistrationResponseDto registerVolunteer(Long eventId, Long studentUserId) {
        StudentProfile student = findProfile(studentUserId);

        // Lock the event row so concurrent registrations see accurate seat counts
        Event event = eventRepository.findByIdForUpdate(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", eventId));

        if (event.getStatus() != EventStatus.PUBLISHED) {
            throw new IllegalStateException("Registration is closed: the event is not open for registration.");
        }
        if (registrationRepository.findByEventIdAndStudentId(eventId, student.getId()).isPresent()) {
            throw new IllegalStateException("You have already registered for this event.");
        }

        long approved = registrationRepository.countByEventIdAndStatus(eventId, RegistrationStatus.APPROVED);
        EventRegistration registration = EventRegistration.builder()
                .event(event)
                .student(student)
                .status(approved < event.getCapacity() ? RegistrationStatus.APPROVED : RegistrationStatus.WAITLISTED)
                .build();

        return DtoMapper.toRegistrationDto(registrationRepository.save(registration));
    }

    @Override
    @Transactional
    public RegistrationResponseDto processOfficerWorkflow(Long registrationId, RegistrationStatus targetAction) {
        if (targetAction != RegistrationStatus.APPROVED && targetAction != RegistrationStatus.REJECTED) {
            throw new IllegalArgumentException("Decision must be APPROVED or REJECTED.");
        }
        EventRegistration record = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new ResourceNotFoundException("EventRegistration", "id", registrationId));

        Event event = eventRepository.findByIdForUpdate(record.getEvent().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", record.getEvent().getId()));

        RegistrationStatus previous = record.getStatus();
        if (previous == targetAction) {
            return DtoMapper.toRegistrationDto(record);
        }

        if (targetAction == RegistrationStatus.APPROVED) {
            long approved = registrationRepository.countByEventIdAndStatus(event.getId(), RegistrationStatus.APPROVED);
            if (approved >= event.getCapacity()) {
                throw new IllegalStateException("The event is already at full capacity.");
            }
            record.setStatus(RegistrationStatus.APPROVED);
        } else {
            record.setStatus(RegistrationStatus.REJECTED);
            if (previous == RegistrationStatus.APPROVED) {
                registrationRepository.flush();
                promoteNextFromWaitlist(event.getId());
            }
        }
        return DtoMapper.toRegistrationDto(registrationRepository.save(record));
    }

    @Override
    @Transactional
    public void cancelRegistration(Long eventId, Long studentUserId) {
        StudentProfile student = findProfile(studentUserId);
        Event event = eventRepository.findByIdForUpdate(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", eventId));
        if (event.getStatus() == EventStatus.COMPLETED) {
            throw new IllegalStateException("You cannot cancel a registration for a completed event.");
        }

        EventRegistration record = registrationRepository.findByEventIdAndStudentId(eventId, student.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Registration", "eventId", eventId));

        RegistrationStatus previous = record.getStatus();
        registrationRepository.delete(record);
        registrationRepository.flush();

        // An approved seat opened up: auto-promote the earliest waitlisted volunteer
        if (previous == RegistrationStatus.APPROVED) {
            promoteNextFromWaitlist(eventId);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<RegistrationResponseDto> listForEvent(Long eventId) {
        if (!eventRepository.existsById(eventId)) {
            throw new ResourceNotFoundException("Event", "id", eventId);
        }
        Map<Long, Attendance> attendanceByStudent = attendanceRepository.findByEventId(eventId).stream()
                .collect(Collectors.toMap(a -> a.getStudent().getId(), Function.identity(), (a, b) -> a));
        Set<Long> certified = certificateRepository.findByEventId(eventId).stream()
                .map(c -> c.getStudent().getId()).collect(Collectors.toSet());
        return registrationRepository.findByEventIdOrderByRegistrationDateAsc(eventId).stream()
                .map(r -> DtoMapper.toRegistrationDto(r, attendanceByStudent.get(r.getStudent().getId()),
                        certified.contains(r.getStudent().getId())))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RegistrationResponseDto> listForUser(Long userId) {
        return studentProfileRepository.findByUserId(userId)
                .map(sp -> registrationRepository.findByStudentIdOrderByRegistrationDateDesc(sp.getId()).stream()
                        .map(r -> DtoMapper.toRegistrationDto(r,
                                attendanceRepository.findByEventIdAndStudentId(r.getEvent().getId(), sp.getId()).orElse(null),
                                certificateRepository.findByEventIdAndStudentId(r.getEvent().getId(), sp.getId()).isPresent()))
                        .toList())
                .orElse(List.of());
    }

    private void promoteNextFromWaitlist(Long eventId) {
        List<EventRegistration> waitlist = registrationRepository.findWaitlistedVolunteersOrdered(eventId);
        if (!waitlist.isEmpty()) {
            EventRegistration next = waitlist.get(0);
            next.setStatus(RegistrationStatus.APPROVED);
            registrationRepository.save(next);
        }
    }

    private StudentProfile findProfile(Long userId) {
        return studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile", "userId", userId));
    }
}
