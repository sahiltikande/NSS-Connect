package com.nssconnect.core.service.impl;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import com.nssconnect.core.dto.response.CertificateResponseDto;
import com.nssconnect.core.entity.Attendance;
import com.nssconnect.core.entity.Certificate;
import com.nssconnect.core.entity.CertificateTemplate;
import com.nssconnect.core.entity.Event;
import com.nssconnect.core.entity.StudentProfile;
import com.nssconnect.core.exception.ResourceNotFoundException;
import com.nssconnect.core.mapper.DtoMapper;
import com.nssconnect.core.repository.AttendanceRepository;
import com.nssconnect.core.repository.CertificateRepository;
import com.nssconnect.core.repository.CertificateTemplateRepository;
import com.nssconnect.core.repository.EventRepository;
import com.nssconnect.core.repository.StudentProfileRepository;
import com.nssconnect.core.service.interfaces.CertificateService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CertificateServiceImpl implements CertificateService {

    private static final String PUBLIC_PATH_PREFIX = "/files/";

    private final CertificateRepository certificateRepository;
    private final CertificateTemplateRepository templateRepository;
    private final StudentProfileRepository studentRepository;
    private final EventRepository eventRepository;
    private final AttendanceRepository attendanceRepository;

    @Value("${nssconnect.security.salt}")
    private String cryptoSalt;

    @Value("${nssconnect.upload.dir:storage/}")
    private String storageBaseDir;

    @Override
    @Transactional
    public CertificateResponseDto generateCertificate(Long studentId, Long eventId) {
        StudentProfile student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("StudentProfile", "id", studentId));
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", "id", eventId));

        var existing = certificateRepository.findByEventIdAndStudentId(eventId, studentId);
        if (existing.isPresent()) {
            return DtoMapper.toCertificateDto(existing.get(), true);
        }

        // Only volunteers who attended (checked in AND out) are eligible
        Attendance attendance = attendanceRepository.findByEventIdAndStudentId(eventId, studentId)
                .orElseThrow(() -> new IllegalStateException("No attendance record: the volunteer did not attend this event."));
        if (attendance.getCheckOutTime() == null) {
            throw new IllegalStateException("The volunteer has not checked out of this event yet.");
        }

        CertificateTemplate template = templateRepository.findFirstByIsActiveTrue()
                .orElseThrow(() -> new ResourceNotFoundException("CertificateTemplate", "isActive", true));

        String uuid = UUID.randomUUID().toString().replace("-", "").toUpperCase();
        String relativeFilePath = "certificates/" + uuid + ".pdf";
        writeFile(renderCertificatePdf(student, event, attendance, uuid), relativeFilePath);

        Certificate certificate = Certificate.builder()
                .certificateUuid(uuid)
                .student(student)
                .event(event)
                .template(template)
                .secureHash(calculateVerificationHash(uuid, student.getPrn(), event.getId()))
                .pdfUrl(PUBLIC_PATH_PREFIX + relativeFilePath)
                .build();

        return DtoMapper.toCertificateDto(certificateRepository.save(certificate), true);
    }

    @Override
    @Transactional(readOnly = true)
    public CertificateResponseDto verify(String certificateUuid) {
        Certificate c = certificateRepository.findByCertificateUuid(certificateUuid.trim().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Certificate", "id", certificateUuid));
        String expected = calculateVerificationHash(c.getCertificateUuid(), c.getStudent().getPrn(), c.getEvent().getId());
        boolean valid = MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8), c.getSecureHash().getBytes(StandardCharsets.UTF_8));
        return DtoMapper.toCertificateDto(c, valid);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CertificateResponseDto> listForUser(Long userId) {
        return studentRepository.findByUserId(userId)
                .map(sp -> certificateRepository.findByStudentIdOrderByCreatedAtDesc(sp.getId()).stream()
                        .map(c -> DtoMapper.toCertificateDto(c, true)).toList())
                .orElse(List.of());
    }

    private String calculateVerificationHash(String uuid, String prn, Long eventId) {
        try {
            String combined = uuid + "||" + prn + "||" + eventId + "||" + cryptoSalt;
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(combined.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available on this JVM.", e);
        }
    }

    private byte[] renderCertificatePdf(StudentProfile student, Event event, Attendance attendance, String uuid) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4.rotate(), 54, 54, 54, 54);
        PdfWriter.getInstance(document, out);

        document.open();
        Font titleFont = new Font(Font.HELVETICA, 28, Font.BOLD);
        Font subtitleFont = new Font(Font.HELVETICA, 18, Font.ITALIC);
        Font bodyFont = new Font(Font.HELVETICA, 14, Font.NORMAL);
        Font metaFont = new Font(Font.COURIER, 10, Font.NORMAL);

        document.add(new Paragraph(" "));
        Paragraph title = new Paragraph("NATIONAL SERVICE SCHEME (NSS)", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);

        Paragraph subtitle = new Paragraph("Certificate of Participation", subtitleFont);
        subtitle.setAlignment(Element.ALIGN_CENTER);
        subtitle.setSpacingBefore(10);
        document.add(subtitle);

        Paragraph body = new Paragraph(String.format(
                "This is to certify that %s %s (PRN: %s) participated as a volunteer in \"%s\" " +
                "held at %s on %s, contributing %s service hours.",
                student.getFirstName(), student.getLastName(), student.getPrn(), event.getTitle(),
                event.getVenue(), event.getStartDate().format(DateTimeFormatter.ofPattern("dd MMM yyyy")),
                attendance.getHoursEarned().toPlainString()), bodyFont);
        body.setAlignment(Element.ALIGN_CENTER);
        body.setSpacingBefore(40);
        document.add(body);

        Paragraph meta = new Paragraph("\n\nVerification ID: " + uuid, metaFont);
        meta.setAlignment(Element.ALIGN_LEFT);
        document.add(meta);

        document.close();
        return out.toByteArray();
    }

    private void writeFile(byte[] bytes, String relativePath) {
        try {
            Path target = Path.of(storageBaseDir).resolve(relativePath);
            Files.createDirectories(target.getParent());
            Files.write(target, bytes);
        } catch (IOException e) {
            throw new IllegalStateException("Could not save the certificate PDF to storage.", e);
        }
    }
}
