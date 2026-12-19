
package vn.edu.nguyendphong.backend.doctor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import vn.edu.nguyendphong.backend.doctor.dto.DoctorReviewResponse;

import java.util.List;

@RestController
@RequestMapping("/api/doctor/reviews")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorReviewController {

    private final DoctorReviewService reviewService;

    public DoctorReviewController(DoctorReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // Bác sĩ xem đánh giá của mình
    @GetMapping
    public List<DoctorReviewResponse> getMyReviews(
            @AuthenticationPrincipal UserDetails user
    ) {
        return reviewService.getMyReviews(user.getUsername());
    }
}
