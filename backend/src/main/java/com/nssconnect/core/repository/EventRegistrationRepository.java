package com.nssconnect.core.repository;

import com.nssconnect.core.entity.EventRegistration;
import com.nssconnect.core.enums.RegistrationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRegistrationRepository extends JpaRepository<EventRegistration, Long> {
    
    Optional<EventRegistration> findByEventIdAndStudentId(Long eventId, Long studentId);
    
    long countByEventIdAndStatus(Long eventId, RegistrationStatus status);

    List<EventRegistration> findByStudentIdOrderByRegistrationDateDesc(Long studentId);

    List<EventRegistration> findByEventIdOrderByRegistrationDateAsc(Long eventId);

    @Query("SELECT er FROM EventRegistration er WHERE er.event.id = :eventId AND er.status = com.nssconnect.core.enums.RegistrationStatus.WAITLISTED ORDER BY er.registrationDate ASC")
    List<EventRegistration> findWaitlistedVolunteersOrdered(@Param("eventId") Long eventId);
}