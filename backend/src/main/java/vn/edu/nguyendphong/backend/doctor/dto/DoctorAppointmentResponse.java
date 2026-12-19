package vn.edu.nguyendphong.backend.doctor.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record  DoctorAppointmentResponse(
        Integer id,
        String bookingCode,
        String patientName,
        String phone,
        LocalDate date,
        LocalTime start,
        LocalTime end,
        String reason,
        String status
) {
}
