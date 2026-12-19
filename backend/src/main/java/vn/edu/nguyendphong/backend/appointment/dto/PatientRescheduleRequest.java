package vn.edu.nguyendphong.backend.appointment.dto;

import jakarta.validation.constraints.NotNull;

public record  PatientRescheduleRequest(
        @NotNull(message = "Vui lòng chọn khung giờ mới")
        Integer slotId
) {
}
