
package vn.edu.nguyendphong.backend.admin.dto;

public record AdminReviewResponse(
        Integer id,
        String patientName,
        String patientPhone,
        String doctorName,
        Integer doctorId,
        String specialtyName,
        Integer rating,
        String content,
        boolean visible
) {
}
