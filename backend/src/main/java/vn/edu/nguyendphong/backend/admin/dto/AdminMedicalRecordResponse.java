package vn.edu.nguyendphong.backend.admin.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record  AdminMedicalRecordResponse(
        Integer id,
        String bookingCode,
        String patientName,
        String patientPhone,
        String doctorName,
        LocalDate appointmentDate,
        LocalTime appointmentTime,
        String symptoms,
        String diagnosis,
        String prescription,
        String note
) {
}
