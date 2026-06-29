package com.gitinsight;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootTest
class GitInsightApplicationTests {

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void contextLoads() {
        String dbHash = "$2a$10$Mt9rF0UfT7g85aKi7BAo9OTc6KqMbmsIjWuItiFosFBK0x1yLpMke";
        boolean matches = passwordEncoder.matches("AdminPassword123", dbHash);
        System.out.println("==================================================");
        System.out.println("BCrypt password match for 'AdminPassword123': " + matches);
        System.out.println("==================================================");
    }
}
