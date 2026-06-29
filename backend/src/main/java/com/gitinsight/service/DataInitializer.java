package com.gitinsight.service;

import com.gitinsight.entity.Role;
import com.gitinsight.entity.User;
import com.gitinsight.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Seed default admin if it doesn't exist
        String adminEmail = "admin@gitinsight.com";
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = User.builder()
                    .fullName("GitInsight Admin")
                    .email(adminEmail)
                    .password(passwordEncoder.encode("AdminPassword123"))
                    .role(Role.ROLE_ADMIN)
                    .build();
            userRepository.save(admin);
            log.info("Default admin user created successfully with email: {} and password: AdminPassword123", adminEmail);
        } else {
            log.info("Admin user already exists.");
        }
    }
}
