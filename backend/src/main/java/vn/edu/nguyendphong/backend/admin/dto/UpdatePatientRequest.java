package vn.edu.nguyendphong.backend.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record  UpdatePatientRequest(
        @NotBlank(message = "Họ tên không được để trống")
        @Size(max = 255)
        String name,

        LocalDate date,

        String gender,

        String phone,

        @Size(max = 500)
        String address
) {
}
