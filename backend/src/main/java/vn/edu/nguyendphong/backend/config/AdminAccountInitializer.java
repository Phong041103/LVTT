
package vn.edu.nguyendphong.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import vn.edu.nguyendphong.backend.user.AppUser;
import vn.edu.nguyendphong.backend.user.UserRepository;

@Configuration
public class AdminAccountInitializer {

    @Value("${app.admin.email:admin@lvtt.vn}")
    private String adminEmail;

    @Value("${app.admin.password:Admin@123}")
    private String adminPassword;

    @Bean
    public CommandLineRunner createAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {

            // Kiểm tra Admin đã tồn tại chưa
            if (userRepository.existsByEmail(adminEmail)) {
                System.out.println("Admin account already exists!");
                return;
            }

            // Tạo tài khoản Admin
            AppUser admin = new AppUser();

            admin.setEmail(adminEmail);
            admin.setPassword(
                    passwordEncoder.encode(adminPassword)
            );
            admin.setRole("ADMIN");
            admin.setStatus("active");

            userRepository.save(admin);

            System.out.println("================================");
            System.out.println("ADMIN ACCOUNT CREATED!");
            System.out.println("Email: " + adminEmail);
            System.out.println("================================");
        };
    }
}
