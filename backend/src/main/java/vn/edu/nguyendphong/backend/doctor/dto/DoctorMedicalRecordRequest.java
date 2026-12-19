package vn.edu.nguyendphong.backend.doctor.dto;

public record  DoctorMedicalRecordRequest(
        String symptoms,
        String diagnosis,
        String prescription,
        String note
) {
}
