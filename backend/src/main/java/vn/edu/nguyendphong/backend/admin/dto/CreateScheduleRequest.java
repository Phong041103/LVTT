package vn.edu.nguyendphong.backend.admin.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record  CreateScheduleRequest(
        Integer doctorId,
        LocalDate date,
        String shift,
        List<TimeSlotRequest> slots
) {
    public record TimeSlotRequest(
            LocalTime startTime,
            LocalTime endTime
    ) {
    }
}
