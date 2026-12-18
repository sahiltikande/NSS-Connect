package com.nssconnect.core.dto.response;

import java.time.LocalDateTime;

public record CertificateResponseDto(
        String certificateUuid,
        String studentName,
        String prn,
        String eventTitle,
        String pdfUrl,
        LocalDateTime issuedAt,
        boolean valid
) {}
