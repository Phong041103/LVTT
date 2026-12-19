
package vn.edu.nguyendphong.backend.admin;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyendphong.backend.admin.dto.AdminReviewResponse;
import vn.edu.nguyendphong.backend.review.Review;
import vn.edu.nguyendphong.backend.review.ReviewRepository;

import java.util.List;

@Service
public class AdminReviewService {

    private final ReviewRepository reviewRepository;

    public AdminReviewService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    // Lấy tất cả đánh giá, bao gồm cả đánh giá đã ẩn
    @Transactional(readOnly = true)
    public List<AdminReviewResponse> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Ẩn hoặc hiện đánh giá
    @Transactional
    public void updateVisibility(Integer reviewId, boolean visible) {
        Review review = getReview(reviewId);
        review.setVisible(visible);
        reviewRepository.save(review);
    }

    // Xóa đánh giá
    @Transactional
    public void deleteReview(Integer reviewId) {
        Review review = getReview(reviewId);
        reviewRepository.delete(review);
    }

    private Review getReview(Integer reviewId) {
        return reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy đánh giá"
                ));
    }

    private AdminReviewResponse toResponse(Review review) {

        var patient = review.getInformation();
        var doctor = review.getDoctor();

        String doctorName = null;
        Integer doctorId = null;
        String specialtyName = null;

        if (doctor != null) {
            doctorId = doctor.getId();

            if (doctor.getUser() != null) {
                doctorName = doctor.getUser().getEmail();
            }

            if (doctor.getSpecialty() != null) {
                specialtyName = doctor.getSpecialty().getName();
            }
        }


        return new AdminReviewResponse(
                review.getId(),
                patient != null ? patient.getName() : null,
                patient != null ? patient.getPhone() : null,
                doctorName,
                doctorId,
                specialtyName,
                review.getRating(),
                review.getContent(),
                review.isVisible()
        );

    }
}
