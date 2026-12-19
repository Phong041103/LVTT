
package vn.edu.nguyendphong.backend.admin;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import vn.edu.nguyendphong.backend.admin.dto.AdminReviewResponse;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/reviews")
@PreAuthorize("hasRole('ADMIN')")
public class AdminReviewController {

    private final AdminReviewService reviewService;

    public AdminReviewController(AdminReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // Lấy tất cả đánh giá
    @GetMapping
    public List<AdminReviewResponse> getAllReviews() {
        return reviewService.getAllReviews();
    }

    // Ẩn hoặc hiện đánh giá
    @PatchMapping("/{id}/visibility")
    public ResponseEntity<?> updateVisibility(
            @PathVariable Integer id,
            @RequestBody Map<String, Boolean> request
    ) {
        Boolean visible = request.get("visible");

        if (visible == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Thiếu trạng thái hiển thị"));
        }

        reviewService.updateVisibility(id, visible);

        return ResponseEntity.ok(
                Map.of("message", visible
                        ? "Đã hiển thị đánh giá"
                        : "Đã ẩn đánh giá")
        );
    }

    // Xóa đánh giá
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteReview(@PathVariable Integer id) {
        reviewService.deleteReview(id);

        return ResponseEntity.ok(
                Map.of("message", "Đã xóa đánh giá")
        );
    }
}
