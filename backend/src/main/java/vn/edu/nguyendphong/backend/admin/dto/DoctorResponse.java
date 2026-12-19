package vn.edu.nguyendphong.backend.admin.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record  DoctorResponse(
        Integer id,
        Integer userId,
        String email,
        String name,
        String phone,

        LocalDate dateOfBirth,
        String gender,
        String address,

        Integer specialtyId,
        String specialtyName,
        String degree,
        Integer experienceYears,
        BigDecimal fee,
        String photoUrl,
        String introduction
) {
}
