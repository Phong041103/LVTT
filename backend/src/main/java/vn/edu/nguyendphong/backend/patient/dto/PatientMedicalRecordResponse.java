
package vn.edu.nguyendphong.backend.patient.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record PatientMedicalRecordResponse(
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
