package vn.edu.nguyendphong.backend.appointment.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record  PatientBookingResponse(
        Integer appointmentId,
        String bookingCode,
        String status,

        Integer informationId,
        String patientName,

        Integer doctorId,
        String doctorName,
        String specialtyName,

        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime,

        BigDecimal amount,
        String paymentStatus,
        String orderCode,
        String paymentUrl,

        LocalDateTime holdExpiresAt
) {
}
