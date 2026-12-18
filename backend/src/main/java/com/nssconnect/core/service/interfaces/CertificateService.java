package com.nssconnect.core.service.interfaces;

import com.nssconnect.core.dto.response.CertificateResponseDto;

import java.util.List;

public interface CertificateService {
    CertificateResponseDto generateCertificate(Long studentId, Long eventId);
    CertificateResponseDto verify(String certificateUuid);
    List<CertificateResponseDto> listForUser(Long userId);
}
