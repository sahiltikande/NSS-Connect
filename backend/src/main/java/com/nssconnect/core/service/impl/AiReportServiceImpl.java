package com.nssconnect.core.service.impl;

import com.nssconnect.core.entity.Event;
import com.nssconnect.core.exception.ResourceNotFoundException;
import com.nssconnect.core.exception.ServiceUnavailableException;
import com.nssconnect.core.repository.AttendanceRepository;
import com.nssconnect.core.repository.EventRepository;
import com.nssconnect.core.service.interfaces.AiReportService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AiReportServiceImpl implements AiReportService {

    private static final Logger log = LoggerFactory.getLogger(AiReportServiceImpl.class);
    static final String API_KEY_NOT_SET = "not-configured";

    private final ChatModel chatModel;
    private final EventRepository eventRepository;
    private final AttendanceRepository attendanceRepository;

    @Value("classpath:prompts/event-report-template.st")
    private Resource reportPromptTemplateResource;

    @Value("${spring.ai.openai.api-key:" + API_KEY_NOT_SET + "}")
    private String openAiApiKey;

    @Override
    @Transactional(readOnly = true)
    public String generateEventReportJson(Long eventId) {
        if (openAiApiKey == null || openAiApiKey.isBlank() || API_KEY_NOT_SET.equals(openAiApiKey)) {
            throw new ServiceUnavailableException("AI reports are disabled: set SPRING_AI_OPENAI_API_KEY to enable them.");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", eventId));

        long attendeesCount = attendanceRepository.countByEventIdAndStatusPresent(eventId);
        BigDecimal totalHoursEarned = attendanceRepository.sumHoursEarnedByEventId(eventId);
        Long totalPointsEarned = attendanceRepository.sumPointsEarnedByEventId(eventId);

        PromptTemplate promptTemplate = new PromptTemplate(reportPromptTemplateResource);
        Prompt prompt = promptTemplate.create(Map.of(
                "title", event.getTitle(),
                "category", event.getCategory().name(),
                "venue", event.getVenue(),
                "startDate", event.getStartDate().toString(),
                "endDate", event.getEndDate().toString(),
                "capacity", String.valueOf(event.getCapacity()),
                "attendeesCount", String.valueOf(attendeesCount),
                "totalHours", totalHoursEarned != null ? totalHoursEarned.toPlainString() : "0.00",
                "totalPoints", totalPointsEarned != null ? totalPointsEarned.toString() : "0",
                // No feedback feature exists yet; say so honestly instead of inventing feedback.
                "feedbackSamples", "No volunteer feedback has been collected for this event. "
                        + "State that sentiment data is unavailable rather than inferring it."
        ));

        try {
            String text = chatModel.call(prompt).getResult().getOutput().getText();
            return stripCodeFences(text);
        } catch (RuntimeException e) {
            log.warn("AI report generation failed for event {}: {}", eventId, e.getMessage());
            throw new ServiceUnavailableException("The AI provider could not generate the report. Check the API key and try again.", e);
        }
    }

    /** Models sometimes wrap JSON in ```json fences despite instructions; remove them. */
    private static String stripCodeFences(String text) {
        if (text == null) return "{}";
        String t = text.trim();
        if (t.startsWith("```")) {
            int firstNewline = t.indexOf('\n');
            int lastFence = t.lastIndexOf("```");
            if (firstNewline > 0 && lastFence > firstNewline) {
                t = t.substring(firstNewline + 1, lastFence).trim();
            }
        }
        return t;
    }
}
