package vn.edu.nguyendphong.backend.doctor.dto;

import java.time.LocalDate;

public record  ScheduleResponse(
        Integer id,
        LocalDate date,
        String shift
) {
}
