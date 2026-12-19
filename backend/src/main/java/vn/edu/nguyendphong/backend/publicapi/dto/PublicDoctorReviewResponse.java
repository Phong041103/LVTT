
package vn.edu.nguyendphong.backend.publicapi.dto;

import java.time.LocalDateTime;

public record PublicDoctorReviewResponse(
        Integer id,
        String reviewerName,
        Integer rating,
        String content,
        LocalDateTime createdAt
) {
}
