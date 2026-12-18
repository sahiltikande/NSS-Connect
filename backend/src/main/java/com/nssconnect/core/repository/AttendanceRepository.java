package com.nssconnect.core.repository;

import com.nssconnect.core.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    
    Optional<Attendance> findByEventIdAndStudentId(Long eventId, Long studentId);

    List<Attendance> findByEventId(Long eventId);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.event.id = :eventId AND a.status IN (com.nssconnect.core.enums.AttendanceStatus.PRESENT, com.nssconnect.core.enums.AttendanceStatus.LATE)")
    long countByEventIdAndStatusPresent(@Param("eventId") Long eventId);

    @Query("SELECT SUM(a.hoursEarned) FROM Attendance a WHERE a.event.id = :eventId")
    BigDecimal sumHoursEarnedByEventId(@Param("eventId") Long eventId);

    @Query("SELECT SUM(a.pointsEarned) FROM Attendance a WHERE a.event.id = :eventId")
    Long sumPointsEarnedByEventId(@Param("eventId") Long eventId);
}