package vn.edu.nguyendphong.backend.appointment.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public record  PatientAppointmentResponse(
        Integer id,
        String bookingCode,

        String patientName,
        String patientPhone,

        Integer doctorId,
        String doctorName,
        String specialtyName,

        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime,

        String reason,
        String status,

        String paymentStatus,
        BigDecimal amount,
        String paymentMethod,
        String paymentUrl,

        boolean canCancel,
        boolean canReschedule,
        boolean hasMedicalRecord
) {
}
