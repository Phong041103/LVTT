package vn.edu.nguyendphong.backend.admin.dto;

import vn.edu.nguyendphong.backend.doctor.dto.TimeSlotResponse;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record  AdminScheduleResponse(
        Integer id,
        Integer doctorId,
        String doctorName,
        String specialtyName,
        LocalDate date,
        String shift,
        List<TimeSlotResponse> slots
) {
    public record TimeSlotResponse(
            Integer id,
            LocalTime startTime,
            LocalTime endTime,
            String status
    ) {
    }
}
