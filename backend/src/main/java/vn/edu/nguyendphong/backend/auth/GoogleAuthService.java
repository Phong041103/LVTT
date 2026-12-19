package vn.edu.nguyendphong.backend.auth;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.auth.dto.AuthResponse;
import vn.edu.nguyendphong.backend.security.JwtService;
import vn.edu.nguyendphong.backend.user.AppUser;
import vn.edu.nguyendphong.backend.user.UserRepository;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Locale;

@Service
public class GoogleAuthService {
    private final GoogleIdTokenVerifier verifier;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public GoogleAuthService(
            GoogleIdTokenVerifier verifier,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.verifier = verifier;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse loginWithGoogle(String idTokenString) {

        // 1. Xác minh token Google
        GoogleIdToken googleIdToken;

        try {
            googleIdToken = verifier.verify(idTokenString);
        } catch (GeneralSecurityException | IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Không thể xác minh tài khoản Google"
            );
        }

        if (googleIdToken == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Google ID Token không hợp lệ hoặc đã hết hạn"
            );
        }

        // 2. Đọc thông tin từ token đã xác minh
        GoogleIdToken.Payload payload =
                googleIdToken.getPayload();

        String googleSub = payload.getSubject();

        String email = payload.getEmail()
                .toLowerCase(Locale.ROOT);

        Boolean emailVerified = payload.getEmailVerified();

        // Chỉ cho phép Gmail đã xác minh
        if (!Boolean.TRUE.equals(emailVerified)
                || !email.endsWith("@gmail.com")) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vui lòng sử dụng tài khoản Gmail đã xác minh"
            );
        }

        // 3. Tìm tài khoản đã liên kết với Google
        AppUser user = userRepository
                .findByGoogleSub(googleSub)
                .orElse(null);

        if (user == null) {

            // 4. Kiểm tra email đã tồn tại chưa
            user = userRepository
                    .findByEmail(email)
                    .orElse(null);

            if (user != null) {

                // Không tự động liên kết tài khoản quản trị/bác sĩ
                if (!"PATIENT".equalsIgnoreCase(user.getRole())) {
                    throw new ResponseStatusException(
                            HttpStatus.FORBIDDEN,
                            "Tài khoản này cần đăng nhập bằng phương thức được quản trị viên cấp"
                    );
                }

                // Không cho một email liên kết với Google khác
                if (user.getGoogleSub() != null
                        && !user.getGoogleSub().equals(googleSub)) {

                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Tài khoản đã liên kết với Google khác"
                    );
                }

                // Liên kết Google với tài khoản bệnh nhân cũ
                user.setGoogleSub(googleSub);

                user = userRepository.save(user);

            } else {

                // 5. Tạo tài khoản PATIENT mới
                user = new AppUser();

                user.setEmail(email);

                // Tạo mật khẩu ngẫu nhiên không thể đoán
                // để đáp ứng cột password NOT NULL trong MySQL
                byte[] randomBytes = new byte[32];
                new SecureRandom().nextBytes(randomBytes);

                String randomPassword =
                        Base64.getUrlEncoder()
                                .withoutPadding()
                                .encodeToString(randomBytes);

                user.setPassword(
                        passwordEncoder.encode(randomPassword)
                );

                user.setRole("PATIENT");
                user.setStatus("active");
                user.setGoogleSub(googleSub);

                user = userRepository.save(user);
            }
        }

        // 6. Kiểm tra vai trò
        if (!"PATIENT".equalsIgnoreCase(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Google Login hiện chỉ dành cho bệnh nhân"
            );
        }

        // 7. Kiểm tra tài khoản
        if (!"active".equalsIgnoreCase(user.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tài khoản đã bị khóa"
            );
        }

        // 8. Cấp JWT của hệ thống DT01
        String token = jwtService.generateToken(user);

        return new AuthResponse(
                token,
                "Bearer",
                user.getId(),
                user.getEmail(),
                user.getRole()
        );
    }
}
