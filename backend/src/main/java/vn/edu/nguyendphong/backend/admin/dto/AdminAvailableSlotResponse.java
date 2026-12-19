package vn.edu.nguyendphong.backend.admin.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record  AdminAvailableSlotResponse(
        Integer slotId,
        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime
) {
}
