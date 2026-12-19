package vn.edu.nguyendphong.backend.appointment.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record  PatientAvailableSlotResponse(
        Integer slotId,
        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime
) {
}
