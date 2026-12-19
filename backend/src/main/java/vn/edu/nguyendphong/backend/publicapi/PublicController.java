package vn.edu.nguyendphong.backend.publicapi;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import vn.edu.nguyendphong.backend.publicapi.dto.PublicAvailableSlotResponse;
import vn.edu.nguyendphong.backend.publicapi.dto.PublicDoctorResponse;
import vn.edu.nguyendphong.backend.publicapi.dto.PublicDoctorReviewResponse;
import vn.edu.nguyendphong.backend.publicapi.dto.PublicSpecialtyResponse;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicController {
    private final PublicService publicService;

    public PublicController(PublicService publicService) {
        this.publicService = publicService;
    }

    // Danh sách chuyên khoa
    @GetMapping("/specialties")
    public List<PublicSpecialtyResponse> getSpecialties() {
        return publicService.getSpecialties();
    }

    // Danh sách bác sĩ, hỗ trợ tìm kiếm và lọc chuyên khoa
    @GetMapping("/doctors")
    public List<PublicDoctorResponse> getDoctors(
            @RequestParam(required = false) Integer specialtyId,
            @RequestParam(required = false) String keyword
    ) {
        return publicService.getDoctors(
                specialtyId,
                keyword
        );
    }

// ĐÁNH GIÁ CÔNG KHAI CỦA BÁC SĨ
    @GetMapping("/doctors/{doctorId}/reviews")
    public List<PublicDoctorReviewResponse> getDoctorReviews(
            @PathVariable Integer doctorId
    ) {

        return publicService.getDoctorReviews(doctorId);

    }


    // Khung giờ trống của bác sĩ theo ngày
    @GetMapping("/doctors/{doctorId}/slots")
    public List<PublicAvailableSlotResponse> getAvailableSlots(
            @PathVariable Integer doctorId,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {
        return publicService.getAvailableSlots(
                doctorId,
                date
        );
    }
}
