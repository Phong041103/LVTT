
package vn.edu.nguyendphong.backend.doctor.dto;

import java.time.LocalDateTime;

public record DoctorReviewResponse(
        Integer id,
        Integer appointmentId,
        String bookingCode,
        String patientName,
        Integer rating,
        String content,
        LocalDateTime createdAt
) {
}
