package vn.edu.nguyendphong.backend.admin.dto;

import java.time.LocalDate;

public record  CreatePatientResponse(
        Integer id,
        Integer userId,
        String email,
        String name,
        LocalDate dateOfBirth,
        String gender,
        String phone,
        String address,
        boolean accountCreated,
        String message
) {
}
