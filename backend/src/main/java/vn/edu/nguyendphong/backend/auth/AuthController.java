package vn.edu.nguyendphong.backend.auth;


import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.edu.nguyendphong.backend.auth.dto.AuthResponse;
import vn.edu.nguyendphong.backend.auth.dto.GoogleLoginRequest;
import vn.edu.nguyendphong.backend.auth.dto.LoginRequest;
import vn.edu.nguyendphong.backend.auth.dto.RegisterRequest;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final GoogleAuthService googleAuthService;

    public AuthController(
            AuthService authService,
            GoogleAuthService googleAuthService
    ) {
        this.authService = authService;
        this.googleAuthService = googleAuthService;
    }

    // Đăng ký bằng email và mật khẩu
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(
            @Valid @RequestBody RegisterRequest request
    ) {
        return authService.register(request);
    }

    // Đăng nhập bằng email và mật khẩu
    @PostMapping("/login")
    public AuthResponse login(
            @Valid @RequestBody LoginRequest request
    ) {
        return authService.login(request);
    }

    // Đăng nhập bằng Google
    @PostMapping("/google")
    public AuthResponse googleLogin(
            @Valid @RequestBody GoogleLoginRequest request
    ) {
        return googleAuthService.loginWithGoogle(
                request.getIdToken()
        );
    }
}
