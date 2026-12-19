
package vn.edu.nguyendphong.backend.review.dto;

import java.time.LocalDateTime;

public record ReviewResponse(
        Integer id,
        Integer appointmentId,
        String bookingCode,
        Integer doctorId,
        String doctorName,
        String specialtyName,
        Integer rating,
        String content,
        LocalDateTime createdAt
) {
}
