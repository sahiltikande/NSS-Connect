package com.nssconnect.core.controller;

import com.nssconnect.core.dto.response.CertificateResponseDto;
import com.nssconnect.core.security.CurrentUser;
import com.nssconnect.core.service.interfaces.CertificateService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/certificates")
@RequiredArgsConstructor
public class CertificateController {

    private final CertificateService certificateService;
    private final CurrentUser currentUser;

    /** Issue a certificate to a volunteer who checked in and out of the event. */
    @PostMapping
    @PreAuthorize("hasAnyRole('PROGRAM_OFFICER', 'SUPER_ADMIN')")
    public ResponseEntity<CertificateResponseDto> generate(@RequestParam Long studentId, @RequestParam Long eventId) {
        return new ResponseEntity<>(certificateService.generateCertificate(studentId, eventId), HttpStatus.CREATED);
    }

    @GetMapping("/me")
    public List<CertificateResponseDto> mine() {
        return certificateService.listForUser(currentUser.get().getId());
    }

    /** Public: anyone holding a certificate ID can check that it is genuine. */
    @GetMapping("/verify/{certificateUuid}")
    public CertificateResponseDto verify(@PathVariable String certificateUuid) {
        return certificateService.verify(certificateUuid);
    }
}
