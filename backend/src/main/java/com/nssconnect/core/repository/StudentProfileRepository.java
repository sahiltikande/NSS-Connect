package com.nssconnect.core.repository;

import com.nssconnect.core.entity.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {
    Optional<StudentProfile> findByUserId(Long userId);
    Optional<StudentProfile> findByPrn(String prn);

    @Query("SELECT sp FROM StudentProfile sp WHERE sp.id NOT IN " +
           "(SELECT er.student.id FROM EventRegistration er WHERE er.event.id = :eventId) " +
           "AND sp.user.isActive = true")
    List<StudentProfile> findEligibleCandidatesForEvent(@Param("eventId") Long eventId);
}