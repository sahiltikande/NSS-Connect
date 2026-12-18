package com.nssconnect.core.service.interfaces;

import com.nssconnect.core.dto.request.EventRequestDto;
import com.nssconnect.core.dto.response.EventResponseDto;
import com.nssconnect.core.enums.EventStatus;

import java.util.List;

public interface EventService {
    EventResponseDto create(EventRequestDto request);
    EventResponseDto update(Long eventId, EventRequestDto request);
    EventResponseDto updateStatus(Long eventId, EventStatus status);
    EventResponseDto get(Long eventId);
    List<EventResponseDto> list();
}
