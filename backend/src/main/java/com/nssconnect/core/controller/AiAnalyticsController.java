package com.nssconnect.core.controller;

import com.nssconnect.core.service.interfaces.AiReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/analytics/ai")
@RequiredArgsConstructor
public class AiAnalyticsController {

    private final AiReportService aiReportService;

    @GetMapping(value = "/event-report/{eventId}", produces = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAnyRole('PROGRAM_OFFICER', 'SUPER_ADMIN')")
    public ResponseEntity<String> generateComplianceReport(@PathVariable("eventId") Long eventId) {
        return ResponseEntity.ok(aiReportService.generateEventReportJson(eventId));
    }
}
