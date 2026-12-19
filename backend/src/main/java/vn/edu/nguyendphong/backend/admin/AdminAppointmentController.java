package vn.edu.nguyendphong.backend.admin;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.edu.nguyendphong.backend.admin.dto.AdminAppointmentResponse;
import vn.edu.nguyendphong.backend.admin.dto.AdminAvailableSlotResponse;
import vn.edu.nguyendphong.backend.admin.dto.AdminCreateAppointmentRequest;
import vn.edu.nguyendphong.backend.admin.dto.AdminRescheduleRequest;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/appointments")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAppointmentController {
    private final AdminAppointmentService appointmentService;

    public AdminAppointmentController(
            AdminAppointmentService appointmentService
    ) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    public List<AdminAppointmentResponse> getAllAppointments() {
        return appointmentService.getAllAppointments();
    }

    // Admin tạo lịch khám cho bệnh nhân
    @PostMapping
    public Map<String, String> createAppointment(
            @RequestBody AdminCreateAppointmentRequest request
    ) {
        appointmentService.createAppointment(request);

        return Map.of(
                "message",
                "Tạo lịch khám thành công."
        );
    }

    // Admin hủy lịch khám
    @PatchMapping("/{appointmentId}/cancel")
    public Map<String, String> cancelAppointment(
            @PathVariable Integer appointmentId
    ) {
        appointmentService.cancelAppointment(appointmentId);

        return Map.of(
                "message",
                "Hủy lịch khám thành công."
        );
    }

    // Admin đổi khung giờ lịch hẹn
    @PatchMapping("/{appointmentId}/reschedule")
    public Map<String, String> rescheduleAppointment(
            @PathVariable Integer appointmentId,
            @RequestBody AdminRescheduleRequest request
    ) {
        appointmentService.rescheduleAppointment(
                appointmentId,
                request.slotId()
        );

        return Map.of(
                "message",
                "Đổi lịch hẹn thành công"
        );
    }

    @GetMapping("/{appointmentId}/available-slots")
    public List<AdminAvailableSlotResponse> getAvailableSlots(
            @PathVariable Integer appointmentId
    ) {
        return appointmentService.getAvailableSlots(appointmentId);
    }
}
