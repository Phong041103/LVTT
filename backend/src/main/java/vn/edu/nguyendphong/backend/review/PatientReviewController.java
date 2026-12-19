
package vn.edu.nguyendphong.backend.review;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import vn.edu.nguyendphong.backend.review.dto.CreateReviewRequest;
import vn.edu.nguyendphong.backend.review.dto.ReviewResponse;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patient")
@PreAuthorize("hasRole('PATIENT')")
public class PatientReviewController {

    private final ReviewService reviewService;

    public PatientReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // Bệnh nhân gửi đánh giá cho một lịch khám
    @PostMapping("/appointments/{appointmentId}/review")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse createReview(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Integer appointmentId,
            @Valid @RequestBody CreateReviewRequest request
    ) {
        return reviewService.createReview(
                user.getUsername(),
                appointmentId,
                request
        );
    }

    // Bệnh nhân xem các đánh giá đang hiển thị của mình
    @GetMapping("/reviews")
    public List<ReviewResponse> getMyReviews(
            @AuthenticationPrincipal UserDetails user
    ) {
        return reviewService.getMyReviews(user.getUsername());
    }
}
