package vn.edu.nguyendphong.backend.admin.dto;

import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record  CreatePatientRequest(
        String email,
        String password,
        String name,
        LocalDate dateOfBirth,
        String gender,
        @Size(max = 10)
        String phone,
        String address
) {
}
