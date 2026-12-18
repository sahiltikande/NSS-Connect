package com.nssconnect.core.config;

import com.nssconnect.core.entity.*;
import com.nssconnect.core.enums.*;
import com.nssconnect.core.repository.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Seeds demo data for local development (profile "dev" only, never in production).
 * All demo accounts use the password from nssconnect.seed.password.
 */
@Component
@Profile("dev")
@RequiredArgsConstructor
public class DevDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DevDataSeeder.class);

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final EventRepository eventRepository;
    private final CertificateTemplateRepository templateRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${nssconnect.seed.password:Password@123}")
    private String seedPassword;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return; // already seeded
        }

        List<Department> departments = departmentRepository.saveAll(List.of(
                dept("Computer Engineering", "COMP"),
                dept("Information Technology", "IT"),
                dept("Electronics and Telecommunication", "ENTC"),
                dept("Mechanical Engineering", "MECH"),
                dept("Civil Engineering", "CIVIL")));

        userRepository.save(user("admin@nss.local", Role.SUPER_ADMIN));
        User officer = userRepository.save(user("officer@nss.local", Role.PROGRAM_OFFICER));
        userRepository.save(user("head@nss.local", Role.STUDENT_HEAD));
        User volunteer = userRepository.save(user("volunteer@nss.local", Role.VOLUNTEER));

        studentProfileRepository.save(StudentProfile.builder()
                .user(volunteer)
                .prn("PRN2026001")
                .rollNumber("CE-001")
                .firstName("Asha")
                .lastName("Patil")
                .department(departments.get(0))
                .academicYear(AcademicYear.SE)
                .contactNumber("9000000001")
                .bloodGroup(BloodGroup.O_POS)
                .emergencyContactName("Ravi Patil")
                .emergencyContactPhone("9000000002")
                .skills("First aid, Photography")
                .build());

        templateRepository.save(CertificateTemplate.builder()
                .name("Default participation certificate")
                .isActive(true)
                .layout("default")
                .build());

        LocalDateTime start = LocalDateTime.now().withSecond(0).withNano(0);
        eventRepository.save(Event.builder()
                .title("Campus Cleanliness Drive")
                .description("Clean-up drive across the main campus and nearby bus stops.")
                .category(EventCategory.CAMPUS_CLEANLINESS)
                .status(EventStatus.PUBLISHED)
                .venue("Main Campus Gate")
                .startDate(start)
                .endDate(start.plusHours(4))
                .capacity(50)
                .allocatedHours(new BigDecimal("4.00"))
                .allocatedPoints(10)
                .requiredSkills("Teamwork")
                .createdBy(officer)
                .build());

        LocalDateTime nextWeek = start.plusDays(7).withHour(9).withMinute(0);
        eventRepository.save(Event.builder()
                .title("Blood Donation Camp")
                .description("Annual blood donation camp with the district hospital. Volunteers help with registration and refreshments.")
                .category(EventCategory.BLOOD_DONATION)
                .status(EventStatus.PUBLISHED)
                .venue("College Auditorium")
                .startDate(nextWeek)
                .endDate(nextWeek.plusHours(6))
                .capacity(25)
                .allocatedHours(new BigDecimal("6.00"))
                .allocatedPoints(20)
                .requiredSkills("First aid, Communication")
                .createdBy(officer)
                .build());

        LocalDateTime later = start.plusDays(21).withHour(8).withMinute(0);
        eventRepository.save(Event.builder()
                .title("Village Literacy Survey")
                .description("Door-to-door literacy survey in the adopted village. Transport provided.")
                .category(EventCategory.RURAL_DEVELOPMENT)
                .status(EventStatus.DRAFT)
                .venue("Adopted village")
                .startDate(later)
                .endDate(later.plusHours(8))
                .capacity(40)
                .allocatedHours(new BigDecimal("8.00"))
                .allocatedPoints(25)
                .createdBy(officer)
                .build());

        log.info("Dev data seeded. Demo logins (password '{}'): admin@nss.local, officer@nss.local, head@nss.local, volunteer@nss.local",
                seedPassword);
    }

    private static Department dept(String name, String code) {
        return Department.builder().name(name).code(code).build();
    }

    private User user(String email, Role role) {
        return User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(seedPassword))
                .role(role)
                .isActive(true)
                .isVerified(true)
                .build();
    }
}
