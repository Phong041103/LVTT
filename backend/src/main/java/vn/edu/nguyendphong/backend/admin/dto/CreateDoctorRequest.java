package vn.edu.nguyendphong.backend.admin.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateDoctorRequest(

        @NotBlank
        @Email
        @Size(max = 255)
        String email,

        @NotBlank
        @Size(min = 8, max = 72)
        String password,

        @NotBlank
        @Size(max = 255)
        String name,

        LocalDate dateOfBirth,

        @Size(max = 20)
        String gender,

        @NotBlank
        @Size(max = 10)
        String phone,

        @Size(max = 500)
        String address,

        Integer specialtyId,

        @Size(max = 255)
        String degree,

        @NotNull
        @Min(0)
        Integer experienceYears,

        @NotNull
        @DecimalMin("0.0")
        BigDecimal fee,

        @Size(max = 10000)
        String introduction
) {
}