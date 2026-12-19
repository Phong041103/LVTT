package vn.edu.nguyendphong.backend.doctor.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalTime;

public record  CreateTimeSlotRequest(
        @NotNull
        LocalTime start,

        @NotNull
        LocalTime end
) {
}
