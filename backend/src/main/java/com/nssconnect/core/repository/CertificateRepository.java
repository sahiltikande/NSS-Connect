package com.nssconnect.core.repository;

import com.nssconnect.core.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    Optional<Certificate> findByEventIdAndStudentId(Long eventId, Long studentId);

    Optional<Certificate> findByCertificateUuid(String certificateUuid);

    java.util.List<Certificate> findByEventId(Long eventId);

    java.util.List<Certificate> findByStudentIdOrderByCreatedAtDesc(Long studentId);
}
