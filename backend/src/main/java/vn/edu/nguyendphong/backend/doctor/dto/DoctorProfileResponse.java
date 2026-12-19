package vn.edu.nguyendphong.backend.doctor.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record  DoctorProfileResponse(
        Integer id,
        String email,
        String name,
        LocalDate dateOfBirth,
        String gender,
        String phone,
        String address,
        String specialty,
        String degree,
        Integer experienceYears,
        BigDecimal fee,
        String photoUrl
) {
}
