package vn.edu.nguyendphong.backend.doctor.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record  DoctorMedicalRecordResponse(
        Integer appointmentId,
        Integer recordId,
        String bookingCode,
        String patientName,
        String patientPhone,
        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime,
        String appointmentStatus,
        String symptoms,
        String diagnosis,
        String prescription,
        String note
) {
}
