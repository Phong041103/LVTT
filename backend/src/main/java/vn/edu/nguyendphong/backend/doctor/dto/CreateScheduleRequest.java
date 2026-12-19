package vn.edu.nguyendphong.backend.doctor.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record  CreateScheduleRequest(
        @NotNull
        LocalDate date,

        @NotBlank
        String shift
) {
}
