package vn.edu.nguyendphong.backend.admin.dto;

import vn.edu.nguyendphong.backend.schedule.Shift;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record  WeeklyScheduleRequest(
        // Bác sĩ được đăng ký lịch
        Integer doctorId,

        // Khoảng thời gian áp dụng
        LocalDate startDate,
        LocalDate endDate,

        // Các quy tắc làm việc lặp lại hằng tuần
        List<WeeklyShiftRule> weeklyRules
) {
    public record WeeklyShiftRule(

            // Ngày trong tuần: MONDAY, TUESDAY...
            DayOfWeek dayOfWeek,

            // Ca làm việc: morning hoặc afternoon
            Shift shift,

            // Giờ bắt đầu
            LocalTime startTime,

            // Giờ kết thúc
            LocalTime endTime

    ) {
    }
}
