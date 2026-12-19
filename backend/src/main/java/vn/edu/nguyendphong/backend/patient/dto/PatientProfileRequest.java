package vn.edu.nguyendphong.backend.patient.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record  PatientProfileRequest(
        @NotBlank(message = "Vui lòng nhập họ tên")
        @Size(max = 255, message = "Họ tên không được quá 255 ký tự")
        String name,

        LocalDate dateOfBirth,

        String gender,

        @Size(max = 20, message = "Số điện thoại không hợp lệ")
        String phone,

        @Size(max = 500, message = "Địa chỉ không được quá 500 ký tự")
        String address
) {
}
