package vn.edu.nguyendphong.backend.doctor;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import vn.edu.nguyendphong.backend.admin.dto.UpdateScheduleRequest;
import vn.edu.nguyendphong.backend.doctor.dto.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctor")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorController {
    private final DoctorService doctorService;
    private final DoctorPhotoService doctorPhotoService;

    public DoctorController(DoctorService doctorService, DoctorPhotoService doctorPhotoService) {
        this.doctorService = doctorService;
        this.doctorPhotoService = doctorPhotoService;
    }

    // 1. Xem thông tin bác sĩ
    @GetMapping("/me")
    public DoctorProfileResponse getProfile(
            @AuthenticationPrincipal UserDetails user
    ) {
        return doctorService.getProfile(user.getUsername());
    }

    // 2. Cập nhật thông tin cá nhân
    @PutMapping("/me")
    public DoctorProfileResponse updateProfile(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody UpdateDoctorProfileRequest request
    ) {
        return doctorService.updateProfile(
                user.getUsername(),
                request
        );
    }

    // Bác sĩ tự cập nhật ảnh đại diện
    @PostMapping(
            value = "/me/photo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public DoctorPhotoResponse updateMyPhoto(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam("photo") MultipartFile photo
    ) {
        String photoUrl = doctorPhotoService.updateMyPhoto(
                user.getUsername(),
                photo
        );

        return new DoctorPhotoResponse(photoUrl);
    }

    // 3. Đổi mật khẩu
    @PutMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody ChangeDoctorPasswordRequest request
    ) {
        doctorService.changePassword(
                user.getUsername(),
                request
        );
    }

    // Danh sách lịch làm việc của bác sĩ
    @GetMapping("/schedules")
    public List<ScheduleResponse> getSchedules(
            @AuthenticationPrincipal UserDetails user
    ) {
        return doctorService.getSchedules(user.getUsername());
    }

    // Tạo lịch làm việc
    @PostMapping("/schedules")
    @ResponseStatus(HttpStatus.CREATED)
    public ScheduleResponse createSchedule(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody CreateScheduleRequest request
    ) {
        return doctorService.createSchedule(
                user.getUsername(),
                request
        );
    }

    // Bác sĩ đăng ký lịch làm việc hằng tuần
    @PostMapping("/schedules/weekly")
    @ResponseStatus(HttpStatus.CREATED)
    public List<ScheduleResponse> createWeeklySchedules(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody DoctorWeeklyScheduleRequest request
    ) {
        return doctorService.createWeeklySchedules(
                user.getUsername(),
                request
        );
    }

    // Danh sách khung giờ
    @GetMapping("/schedules/{scheduleId}/slots")
    public List<TimeSlotResponse> getSlots(
            @PathVariable Integer scheduleId,
            @AuthenticationPrincipal UserDetails user
    ) {
        return doctorService.getSlots(
                scheduleId,
                user.getUsername()
        );
    }

    // Tạo khung giờ
    @PostMapping("/schedules/{scheduleId}/slots")
    @ResponseStatus(HttpStatus.CREATED)
    public TimeSlotResponse createSlot(
            @PathVariable Integer scheduleId,
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody CreateTimeSlotRequest request
    ) {
        return doctorService.createSlot(
                scheduleId,
                user.getUsername(),
                request
        );
    }

    // Lịch hẹn của bác sĩ
    @GetMapping("/appointments")
    public List<DoctorAppointmentResponse> getAppointments(
            @AuthenticationPrincipal UserDetails user
    ) {
        return doctorService.getAppointments(user.getUsername());
    }

    // Bác sĩ sửa lịch làm việc
    @PutMapping("/schedules/{scheduleId}")
    public ScheduleResponse updateSchedule(
            @PathVariable Integer scheduleId,
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody UpdateScheduleRequest request
    ) {
        return doctorService.updateSchedule(
                scheduleId,
                user.getUsername(),
                request
        );
    }

    // Bác sĩ xóa lịch làm việc
    @DeleteMapping("/schedules/{scheduleId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSchedule(
            @PathVariable Integer scheduleId,
            @AuthenticationPrincipal UserDetails user
    ) {
        doctorService.deleteSchedule(
                scheduleId,
                user.getUsername()
        );
    }


// ==========================================
// KHÓA NHIỀU KHUNG GIỜ
// ==========================================

    @PatchMapping("/schedules/slots/block")
    public Map<String, String> blockSlots(
            @RequestBody List<Integer> slotIds,
            @AuthenticationPrincipal UserDetails user
    ) {
        doctorService.blockSlots(
                user.getUsername(),
                slotIds
        );

        return Map.of(
                "message",
                "Khóa khung giờ thành công."
        );
    }

// MỞ KHÓA NHIỀU KHUNG GIỜ
    @PatchMapping("/schedules/slots/unblock")
    public Map<String, String> unblockSlots(
            @RequestBody List<Integer> slotIds,
            @AuthenticationPrincipal UserDetails user
    ) {
        doctorService.unblockSlots(
                user.getUsername(),
                slotIds
        );

        return Map.of(
                "message",
                "Mở khóa khung giờ thành công."
        );
    }


    @PatchMapping("/appointments/{appointmentId}/status")
    public DoctorAppointmentResponse updateAppointmentStatus(
            @PathVariable Integer appointmentId,
            @AuthenticationPrincipal UserDetails user,
            @RequestBody UpdateDoctorAppointmentStatusRequest request
    ) {
        return doctorService.updateAppointmentStatus(
                appointmentId,
                user.getUsername(),
                request == null ? null : request.status()
        );
    }

    // Danh sách hồ sơ khám bệnh của bác sĩ
    @GetMapping("/medical-records")
    public List<DoctorMedicalRecordResponse> getMedicalRecords(
            @AuthenticationPrincipal UserDetails user
    ) {
        return doctorService.getMedicalRecords(user.getUsername());
    }


    // Tạo hoặc cập nhật hồ sơ khám bệnh
    @PutMapping("/appointments/{appointmentId}/medical-record")
    public DoctorMedicalRecordResponse saveMedicalRecord(
            @PathVariable Integer appointmentId,
            @AuthenticationPrincipal UserDetails user,
            @RequestBody DoctorMedicalRecordRequest request
    ) {
        return doctorService.saveMedicalRecord(
                appointmentId,
                user.getUsername(),
                request
        );
    }
}
