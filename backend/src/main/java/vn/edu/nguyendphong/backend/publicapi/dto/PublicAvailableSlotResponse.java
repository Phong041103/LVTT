package vn.edu.nguyendphong.backend.publicapi.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record  PublicAvailableSlotResponse(
        Integer slotId,
        LocalDate date,
        LocalTime startTime,
        LocalTime endTime
) {
}
