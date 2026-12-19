package vn.edu.nguyendphong.backend.doctor.dto;

import java.time.LocalTime;

public record  TimeSlotResponse(
        Integer id,
        LocalTime start,
        LocalTime end,
        String status
) {
}
