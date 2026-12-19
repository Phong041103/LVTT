package vn.edu.nguyendphong.backend.publicapi;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.doctor.Doctor;
import vn.edu.nguyendphong.backend.doctor.DoctorRepository;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.publicapi.dto.PublicAvailableSlotResponse;
import vn.edu.nguyendphong.backend.publicapi.dto.PublicDoctorResponse;
import vn.edu.nguyendphong.backend.publicapi.dto.PublicDoctorReviewResponse;
import vn.edu.nguyendphong.backend.publicapi.dto.PublicSpecialtyResponse;
import vn.edu.nguyendphong.backend.review.Review;
import vn.edu.nguyendphong.backend.review.ReviewRepository;
import vn.edu.nguyendphong.backend.schedule.TimeSlotRepository;
import vn.edu.nguyendphong.backend.specialty.SpecialtyRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Locale;

@Service
public class PublicService {
    private static final ZoneId VIETNAM_ZONE =
            ZoneId.of("Asia/Ho_Chi_Minh");

    private final SpecialtyRepository specialtyRepository;
    private final DoctorRepository doctorRepository;
    private final InformationRepository informationRepository;
    private final ReviewRepository reviewRepository;
    private final TimeSlotRepository timeSlotRepository;

    public PublicService(
            SpecialtyRepository specialtyRepository,
            DoctorRepository doctorRepository,
            InformationRepository informationRepository,
            ReviewRepository reviewRepository,
            TimeSlotRepository timeSlotRepository
    ) {
        this.specialtyRepository = specialtyRepository;
        this.doctorRepository = doctorRepository;
        this.informationRepository = informationRepository;
        this.reviewRepository = reviewRepository;
        this.timeSlotRepository = timeSlotRepository;
    }

     
    // 1. DANH SÁCH CHUYÊN KHOA CÔNG KHAI
     

    @Transactional(readOnly = true)
    public List<PublicSpecialtyResponse> getSpecialties() {

        return specialtyRepository.findAll()
                .stream()
                .map(specialty -> new PublicSpecialtyResponse(
                        specialty.getId(),
                        specialty.getName(),
                        specialty.getDescription(),

                        doctorRepository
                                .countBySpecialty_IdAndUser_StatusIgnoreCase(
                                        specialty.getId(),
                                        "active"
                                )
                ))
                .toList();
    }

     
    // 2. DANH SÁCH BÁC SĨ CÔNG KHAI
     

    @Transactional(readOnly = true)
    public List<PublicDoctorResponse> getDoctors(
            Integer specialtyId,
            String keyword
    ) {

        List<Doctor> doctors;

        if (specialtyId == null) {
            doctors = doctorRepository
                    .findAllByUser_StatusIgnoreCaseOrderByIdAsc("active");
        } else {
            doctors = doctorRepository
                    .findBySpecialty_IdAndUser_StatusIgnoreCaseOrderByIdAsc(
                            specialtyId,
                            "active"
                    );
        }

        String search = keyword == null
                ? ""
                : keyword.trim().toLowerCase(Locale.ROOT);

        return doctors.stream()
                .map(this::toPublicDoctorResponse)
                .filter(doctor ->
                        search.isBlank()
                                || contains(doctor.name(), search)
                                || contains(doctor.specialtyName(), search)
                                || contains(doctor.degree(), search)
                )
                .toList();
    }

    // Chuyển thông tin Entity sang DTO công khai
    private PublicDoctorResponse toPublicDoctorResponse(Doctor doctor) {

        Information information = informationRepository
                .findFirstByUser_IdOrderByIdAsc(
                        doctor.getUser().getId()
                )
                .orElse(null);

        List<Review> reviews =
                reviewRepository.findByDoctor_IdAndVisibleTrue(
                        doctor.getId()
                );

        double averageRating = reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);

        averageRating = Math.round(averageRating * 10.0) / 10.0;

        return new PublicDoctorResponse(
                doctor.getId(),

                information == null
                        ? "Bác sĩ"
                        : information.getName(),

                doctor.getSpecialty().getId(),
                doctor.getSpecialty().getName(),

                doctor.getDegree(),
                doctor.getExperienceYears(),
                doctor.getFee(),

                information == null
                        ? null
                        : information.getPhotoUrl(),

                averageRating,
                reviews.size(),
                doctor.getIntroduction()
        );
    }

    private boolean contains(String value, String keyword) {
        return value != null
                && value.toLowerCase(Locale.ROOT).contains(keyword);
    }

 
// 2B. LẤY ĐÁNH GIÁ CÔNG KHAI CỦA BÁC SĨ
    @Transactional(readOnly = true)
    public List<PublicDoctorReviewResponse> getDoctorReviews(
            Integer doctorId
    ) {

        // Kiểm tra bác sĩ tồn tại và đang hoạt động
        doctorRepository.findById(doctorId)
                .filter(item ->
                        "active".equalsIgnoreCase(
                                item.getUser().getStatus()
                        )
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy bác sĩ hoặc bác sĩ không hoạt động."
                        )
                );

        // Chỉ lấy những đánh giá đang được Admin cho phép hiển thị
        return reviewRepository
                .findByDoctor_IdAndVisibleTrueOrderByCreatedAtDesc(
                        doctorId
                )
                .stream()
                .map(review -> new PublicDoctorReviewResponse(
                        review.getId(),

                        // Ẩn danh tính bệnh nhân
                        "Bệnh nhân DT01",

                        review.getRating(),
                        review.getContent(),
                        review.getCreatedAt()
                ))
                .toList();
    }

    // 3. KHUNG GIỜ CÒN TRỐNG CỦA BÁC SĨ
    @Transactional(readOnly = true)
    public List<PublicAvailableSlotResponse> getAvailableSlots(
            Integer doctorId,
            LocalDate requestedDate
    ) {

        Doctor doctor = doctorRepository.findById(doctorId)
                .filter(item ->
                        "active".equalsIgnoreCase(
                                item.getUser().getStatus()
                        )
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy bác sĩ hoặc bác sĩ không hoạt động."
                        )
                );

        LocalDate today = LocalDate.now(VIETNAM_ZONE);

        LocalDate date = requestedDate == null
                ? today
                : requestedDate;

        // Không hiển thị lịch trong quá khứ
        if (date.isBefore(today)) {
            return List.of();
        }

        LocalTime now = LocalTime.now(VIETNAM_ZONE);

        return timeSlotRepository
                .findBySchedule_Doctor_IdAndSchedule_DateAndStatusOrderByStartTimeAsc(
                        doctor.getId(),
                        date,
                        "available"
                )
                .stream()

                // Nếu là hôm nay thì loại bỏ những giờ đã qua
                .filter(slot ->
                        !date.equals(today)
                                || slot.getStartTime().isAfter(now)
                )

                .map(slot -> new PublicAvailableSlotResponse(
                        slot.getId(),
                        date,
                        slot.getStartTime(),
                        slot.getEndTime()
                ))
                .toList();
    }
}
