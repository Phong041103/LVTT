package vn.edu.nguyendphong.backend.patient.dto;

import java.time.LocalDate;

public record  PatientProfileResponse(
        Integer id,
        String name,
        LocalDate dateOfBirth,
        String gender,
        String phone,
        String address,
        String photoUrl,
        boolean primary
) {
}
