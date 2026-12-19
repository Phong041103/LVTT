package vn.edu.nguyendphong.backend.auth.dto;

public record  AuthResponse(
        String token,
        String tokenType,
        Integer userId,
        String email,
        String role
) {
}
