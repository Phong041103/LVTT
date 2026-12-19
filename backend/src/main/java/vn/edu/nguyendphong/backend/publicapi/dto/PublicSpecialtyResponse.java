package vn.edu.nguyendphong.backend.publicapi.dto;

public record  PublicSpecialtyResponse(
        Integer id,
        String name,
        String description,
        long doctorCount
) {
}
