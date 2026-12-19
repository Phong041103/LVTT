package vn.edu.nguyendphong.backend.admin.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record  AdminAppointmentResponse(
        Integer id,
        String bookingCode,

        Integer slotId,
        Integer doctorId,

        String patientName,
        String patientPhone,
        String doctorName,
        String specialtyName,

        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime,

        String reason,
        String status
) {
}
