package com.nssconnect.core.config;

import com.nssconnect.core.entity.CertificateTemplate;
import com.nssconnect.core.entity.User;
import com.nssconnect.core.enums.Role;
import com.nssconnect.core.repository.CertificateTemplateRepository;
import com.nssconnect.core.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Production first-run setup: if ADMIN_EMAIL and ADMIN_PASSWORD are set and the account does not exist,
 * creates that SUPER_ADMIN. Also makes sure an active certificate template exists.
 * Remove ADMIN_PASSWORD from the environment once the admin has logged in.
 */
@Component
@Profile("!dev")
@Order(1)
@RequiredArgsConstructor
public class AdminBootstrap implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final UserRepository userRepository;
    private final CertificateTemplateRepository templateRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${ADMIN_EMAIL:}")
    private String adminEmail;

    @Value("${ADMIN_PASSWORD:}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(String... args) {
        if (templateRepository.findFirstByIsActiveTrue().isEmpty()) {
            templateRepository.save(CertificateTemplate.builder()
                    .name("Default participation certificate").isActive(true).layout("default").build());
        }

        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            return;
        }
        String email = adminEmail.trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            return;
        }
        if (adminPassword.length() < 12) {
            log.warn("ADMIN_PASSWORD is shorter than 12 characters; the admin account was NOT created.");
            return;
        }
        userRepository.save(User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(adminPassword))
                .role(Role.SUPER_ADMIN)
                .isActive(true)
                .isVerified(true)
                .build());
        log.info("Created initial SUPER_ADMIN account {}", email);
    }
}
