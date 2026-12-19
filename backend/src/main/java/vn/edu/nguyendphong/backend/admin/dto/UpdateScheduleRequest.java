package vn.edu.nguyendphong.backend.admin.dto;

import vn.edu.nguyendphong.backend.schedule.Shift;

import java.time.LocalTime;

public record  UpdateScheduleRequest(
        Shift shift,
        LocalTime startTime,
        LocalTime endTime
) {
}
