package com.nssconnect.core.entity;

import com.nssconnect.core.enums.EventCategory;
import com.nssconnect.core.enums.EventStatus;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Column(nullable = false, length = 200)
    private String title;

    @NotNull
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @NotNull
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR) // stored as VARCHAR, not a native MySQL ENUM
    @Column(nullable = false)
    private EventCategory category;

    @NotNull
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR) // stored as VARCHAR, not a native MySQL ENUM
    @Column(nullable = false)
    private EventStatus status;

    @NotNull
    @Column(nullable = false, length = 255)
    private String venue;

    @NotNull
    @Column(name = "start_date", nullable = false)
    private LocalDateTime startDate;

    @NotNull
    @Column(name = "end_date", nullable = false)
    private LocalDateTime endDate;

    @NotNull
    @Column(nullable = false)
    private Integer capacity;

    @NotNull
    @Column(name = "allocated_hours", nullable = false, precision = 4, scale = 2)
    private BigDecimal allocatedHours;

    @NotNull
    @Column(name = "allocated_points", nullable = false)
    private Integer allocatedPoints;

    @Column(name = "required_skills", length = 255)
    private String requiredSkills;

    @Column(name = "banner_url", length = 512)
    private String bannerUrl;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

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