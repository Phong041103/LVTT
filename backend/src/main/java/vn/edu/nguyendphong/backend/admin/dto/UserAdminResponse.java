package vn.edu.nguyendphong.backend.admin.dto;

public record  UserAdminResponse(
        Integer id,
        String email,
        String role,
        String status,
        boolean googleLinked
) {
}
