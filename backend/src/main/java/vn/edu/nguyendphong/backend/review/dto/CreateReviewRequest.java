
package vn.edu.nguyendphong.backend.review.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateReviewRequest(

        @NotNull(message = "Vui lòng chọn số sao đánh giá")
        @Min(value = 1, message = "Số sao tối thiểu là 1")
        @Max(value = 5, message = "Số sao tối đa là 5")
        Integer rating,

        @Size(max = 2000, message = "Nội dung đánh giá không được vượt quá 2000 ký tự")
        String content

) {
}
