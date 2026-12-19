package vn.edu.nguyendphong.backend.publicapi.dto;

import java.math.BigDecimal;

public record  PublicDoctorResponse(
        Integer id,
        String name,
        Integer specialtyId,
        String specialtyName,
        String degree,
        Integer experienceYears,
        BigDecimal fee,
        String photoUrl,
        double averageRating,
        long reviewCount,
        String introduction
) {
}
