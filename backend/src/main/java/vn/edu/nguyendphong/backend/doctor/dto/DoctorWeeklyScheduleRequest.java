package vn.edu.nguyendphong.backend.doctor.dto;

import vn.edu.nguyendphong.backend.admin.dto.WeeklyScheduleRequest;
import vn.edu.nguyendphong.backend.schedule.Shift;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record  DoctorWeeklyScheduleRequest(
        LocalDate startDate,
        LocalDate endDate,
        List<WeeklyScheduleRequest.WeeklyShiftRule> weeklyRules
) {
    public record WeeklyShiftRule(

            DayOfWeek dayOfWeek,
            Shift shift,
            LocalTime startTime,
            LocalTime endTime

    ) {
    }
}
