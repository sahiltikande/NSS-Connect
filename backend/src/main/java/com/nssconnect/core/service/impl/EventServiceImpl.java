package com.nssconnect.core.service.impl;

import com.nssconnect.core.dto.request.EventRequestDto;
import com.nssconnect.core.dto.response.EventResponseDto;
import com.nssconnect.core.entity.Event;
import com.nssconnect.core.entity.User;
import com.nssconnect.core.enums.EventStatus;
import com.nssconnect.core.enums.RegistrationStatus;
import com.nssconnect.core.exception.ResourceNotFoundException;
import com.nssconnect.core.mapper.DtoMapper;
import com.nssconnect.core.repository.EventRegistrationRepository;
import com.nssconnect.core.repository.EventRepository;
import com.nssconnect.core.repository.StudentProfileRepository;
import com.nssconnect.core.security.CurrentUser;
import com.nssconnect.core.service.interfaces.EventService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EventServiceImpl implements EventService {

    /** Statuses a volunteer is allowed to see; drafts and cancelled events are staff-only. */
    private static final List<EventStatus> VOLUNTEER_VISIBLE =
            List.of(EventStatus.PUBLISHED, EventStatus.ONGOING, EventStatus.COMPLETED);

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final CurrentUser currentUser;

    @Override
    @Transactional
    public EventResponseDto create(EventRequestDto request) {
        validateDates(request);
        Event event = Event.builder()
                .createdBy(currentUser.get())
                .status(Boolean.TRUE.equals(request.publish()) ? EventStatus.PUBLISHED : EventStatus.DRAFT)
                .build();
        apply(event, request);
        return toDto(eventRepository.save(event), null);
    }

    @Override
    @Transactional
    public EventResponseDto update(Long eventId, EventRequestDto request) {
        validateDates(request);
        Event event = findEvent(eventId);
        apply(event, request);
        return toDto(event, null);
    }

    @Override
    @Transactional
    public EventResponseDto updateStatus(Long eventId, EventStatus status) {
        Event event = findEvent(eventId);
        event.setStatus(status);
        return toDto(event, null);
    }

    @Override
    @Transactional(readOnly = true)
    public EventResponseDto get(Long eventId) {
        User user = currentUser.get();
        Event event = findEvent(eventId);
        if (!CurrentUser.isStaff(user) && !VOLUNTEER_VISIBLE.contains(event.getStatus())) {
            throw new ResourceNotFoundException("Event", "id", eventId);
        }
        return toDto(event, user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EventResponseDto> list() {
        User user = currentUser.get();
        List<Event> events = CurrentUser.isStaff(user)
                ? eventRepository.findAllByOrderByStartDateDesc()
                : eventRepository.findByStatusInOrderByStartDateAsc(VOLUNTEER_VISIBLE);
        return events.stream().map(e -> toDto(e, user)).toList();
    }

    private EventResponseDto toDto(Event event, User viewer) {
        long approved = registrationRepository.countByEventIdAndStatus(event.getId(), RegistrationStatus.APPROVED);
        String myStatus = null;
        if (viewer != null) {
            myStatus = studentProfileRepository.findByUserId(viewer.getId())
                    .flatMap(sp -> registrationRepository.findByEventIdAndStudentId(event.getId(), sp.getId()))
                    .map(r -> r.getStatus().name())
                    .orElse(null);
        }
        return DtoMapper.toEventDto(event, approved, myStatus);
    }

    private Event findEvent(Long id) {
        return eventRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Event", "id", id));
    }

    private static void validateDates(EventRequestDto r) {
        if (!r.endDate().isAfter(r.startDate())) {
            throw new IllegalArgumentException("endDate must be after startDate.");
        }
    }

    private static void apply(Event e, EventRequestDto r) {
        e.setTitle(r.title());
        e.setDescription(r.description());
        e.setCategory(r.category());
        e.setVenue(r.venue());
        e.setStartDate(r.startDate());
        e.setEndDate(r.endDate());
        e.setCapacity(r.capacity());
        e.setAllocatedHours(r.allocatedHours());
        e.setAllocatedPoints(r.allocatedPoints());
        e.setRequiredSkills(r.requiredSkills());
        e.setBannerUrl(r.bannerUrl());
    }
}
