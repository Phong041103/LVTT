
package vn.edu.nguyendphong.backend.doctor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyendphong.backend.doctor.dto.DoctorReviewResponse;
import vn.edu.nguyendphong.backend.review.Review;
import vn.edu.nguyendphong.backend.review.ReviewRepository;

import java.util.List;

@Service
public class DoctorReviewService {

    private final DoctorRepository doctorRepository;
    private final ReviewRepository reviewRepository;

    public DoctorReviewService(
            DoctorRepository doctorRepository,
            ReviewRepository reviewRepository
    ) {
        this.doctorRepository = doctorRepository;
        this.reviewRepository = reviewRepository;
    }

    // Bác sĩ xem các đánh giá đang hiển thị của mình
    @Transactional(readOnly = true)
    public List<DoctorReviewResponse> getMyReviews(String email) {

        Doctor doctor = doctorRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy hồ sơ bác sĩ"
                ));

        return reviewRepository
                .findByDoctor_IdAndVisibleTrueOrderByCreatedAtDesc(
                        doctor.getId()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private DoctorReviewResponse toResponse(Review review) {

        return new DoctorReviewResponse(
                review.getId(),
                review.getAppointment().getId(),
                review.getAppointment().getBookingCode(),
                review.getInformation().getName(),
                review.getRating(),
                review.getContent(),
                review.getCreatedAt()
        );
    }
}
