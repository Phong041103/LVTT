
package vn.edu.nguyendphong.backend.review;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyendphong.backend.appointment.Appointment;
import vn.edu.nguyendphong.backend.appointment.AppointmentRepository;
import vn.edu.nguyendphong.backend.doctor.Doctor;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.review.dto.CreateReviewRequest;
import vn.edu.nguyendphong.backend.review.dto.ReviewResponse;
import vn.edu.nguyendphong.backend.user.AppUser;
import vn.edu.nguyendphong.backend.user.UserRepository;

import java.util.List;
import java.util.Locale;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final AppointmentRepository appointmentRepository;
    private final InformationRepository informationRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            AppointmentRepository appointmentRepository,
            InformationRepository informationRepository, UserRepository userRepository
            ) {
        this.reviewRepository = reviewRepository;
        this.appointmentRepository = appointmentRepository;
        this.informationRepository = informationRepository;
        this.userRepository = userRepository;
    }

    // Bệnh nhân gửi đánh giá cho lịch khám
    @Transactional
    public ReviewResponse createReview(
            String email,
            Integer appointmentId,
            CreateReviewRequest request
    ) {

        if (request == null || request.rating() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập số sao đánh giá"
            );
        }

        if (request.rating() < 1 || request.rating() > 5) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số sao đánh giá phải từ 1 đến 5"
            );
        }

        // Lấy tài khoản đang đăng nhập
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy tài khoản"
                ));

        // Lấy lịch khám
        Appointment appointment = appointmentRepository
                .findByIdForUpdate(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch khám"
                ));

        // Chỉ được đánh giá khi đã hoàn thành
        if (!"completed".equalsIgnoreCase(appointment.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được đánh giá sau khi hoàn thành lịch khám"
            );
        }

        // Kiểm tra lịch khám có thuộc tài khoản đang đăng nhập không
        Information information = appointment.getInformation();

        if (information.getUser() == null
                || !information.getUser().getId().equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền đánh giá lịch khám này"
            );
        }

        // Kiểm tra đã đánh giá lịch này chưa
        if (reviewRepository.existsByAppointment_Id(appointmentId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch khám này đã được đánh giá"
            );
        }

        // Lấy bác sĩ từ Appointment -> TimeSlot -> Schedule -> Doctor
        Doctor doctor = appointment.getTimeSlot()
                .getSchedule()
                .getDoctor();

        Review review = new Review();

        review.setAppointment(appointment);
        review.setInformation(information);
        review.setDoctor(doctor);
        review.setRating(request.rating());

        String content = request.content();

        review.setContent(
                content == null || content.isBlank()
                        ? null
                        : content.trim()
        );

        review.setVisible(true);

        Review savedReview = reviewRepository.save(review);

        return toResponse(savedReview);
    }

    // Bệnh nhân xem các đánh giá đang hiển thị của mình
    @Transactional(readOnly = true)
    public List<ReviewResponse> getMyReviews(String email) {

        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy tài khoản"
                ));

        return reviewRepository
                .findByInformation_User_IdAndVisibleTrueOrderByCreatedAtDesc(
                        user.getId()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ReviewResponse toResponse(Review review) {

        Appointment appointment = review.getAppointment();
        Doctor doctor = review.getDoctor();

        String doctorName = doctor.getUser() != null
                ? doctor.getUser().getEmail()
                : "Bác sĩ";

        String specialtyName = doctor.getSpecialty() != null
                ? doctor.getSpecialty().getName()
                : null;

        return new ReviewResponse(
                review.getId(),
                appointment.getId(),
                appointment.getBookingCode(),
                doctor.getId(),
                doctorName,
                specialtyName,
                review.getRating(),
                review.getContent(),
                review.getCreatedAt()
        );
    }
}
