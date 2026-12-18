package com.nssconnect.core.entity;

import com.nssconnect.core.enums.AcademicYear;
import com.nssconnect.core.enums.BloodGroup;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false)
    private User user;

    @NotNull
    @Column(unique = true, nullable = false, length = 20)
    private String prn;

    @NotNull
    @Column(name = "roll_number", nullable = false, length = 15)
    private String rollNumber;

    @NotNull
    @Column(name = "first_name", nullable = false, length = 50)
    private String firstName;

    @NotNull
    @Column(name = "last_name", nullable = false, length = 50)
    private String lastName;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @NotNull
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR) // stored as VARCHAR, not a native MySQL ENUM
    @Column(name = "academic_year", nullable = false)
    private AcademicYear academicYear;

    @NotNull
    @Column(name = "contact_number", nullable = false, length = 15)
    private String contactNumber;

    @NotNull
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR) // stored as VARCHAR, not a native MySQL ENUM
    @Column(name = "blood_group", nullable = false)
    private BloodGroup bloodGroup;

    @NotNull
    @Column(name = "emergency_contact_name", nullable = false, length = 100)
    private String emergencyContactName;

    @NotNull
    @Column(name = "emergency_contact_phone", nullable = false, length = 15)
    private String emergencyContactPhone;

    @Column(name = "profile_picture_url", length = 512)
    private String profilePictureUrl;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Builder.Default
    @Column(name = "total_hours_accumulated", precision = 6, scale = 2)
    private BigDecimal totalHoursAccumulated = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "total_points_accumulated")
    private Integer totalPointsAccumulated = 0;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}