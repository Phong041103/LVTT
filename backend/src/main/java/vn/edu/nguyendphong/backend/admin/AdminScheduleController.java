package vn.edu.nguyendphong.backend.admin;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.edu.nguyendphong.backend.admin.dto.AdminScheduleResponse;
import vn.edu.nguyendphong.backend.admin.dto.CreateScheduleRequest;
import vn.edu.nguyendphong.backend.admin.dto.UpdateScheduleRequest;
import vn.edu.nguyendphong.backend.admin.dto.WeeklyScheduleRequest;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/schedules")
@PreAuthorize("hasRole('ADMIN')")
public class AdminScheduleController {
    private final AdminScheduleService scheduleService;

    public AdminScheduleController(
            AdminScheduleService scheduleService
    ) {
        this.scheduleService = scheduleService;
    }

    // Lấy danh sách lịch làm việc
    @GetMapping
    public List<AdminScheduleResponse> getAllSchedules() {
        return scheduleService.getAllSchedules();
    }

    // Tạo lịch làm việc cho một ngày
    @PostMapping
    public AdminScheduleResponse createSchedule(
            @RequestBody CreateScheduleRequest request
    ) {
        return scheduleService.createSchedule(request);
    }

    // Đăng ký lịch làm việc cố định theo tuần
    @PostMapping("/weekly")
    public List<AdminScheduleResponse> createWeeklySchedules(
            @RequestBody WeeklyScheduleRequest request
    ) {
        return scheduleService.createWeeklySchedules(request);
    }

    // Sửa lịch làm việc của một ngày
    @PutMapping("/{scheduleId}")
    public AdminScheduleResponse updateSchedule(
            @PathVariable Integer scheduleId,
            @RequestBody UpdateScheduleRequest request
    ) {
        return scheduleService.updateSchedule(scheduleId, request);
    }

    // Xóa lịch làm việc theo ID
    @DeleteMapping("/{scheduleId}")
    public Map<String, String> deleteSchedule(
            @PathVariable Integer scheduleId
    ) {
        scheduleService.deleteSchedule(scheduleId);

        return Map.of(
                "message", "Xóa lịch làm việc thành công."
        );
    }

    // Khóa nhiều khung giờ cùng lúc
    @PatchMapping("/slots/block")
    public Map<String, String> blockSlots(
            @RequestBody List<Integer> slotIds
    ) {
        scheduleService.blockSlots(slotIds);

        return Map.of(
                "message",
                "Khóa khung giờ thành công."
        );
    }

    // Mở khóa nhiều khung giờ cùng lúc
    @PatchMapping("/slots/unblock")
    public Map<String, String> unblockSlots(
            @RequestBody List<Integer> slotIds
    ) {
        scheduleService.unblockSlots(slotIds);

        return Map.of(
                "message",
                "Mở khóa khung giờ thành công."
        );
    }

}
