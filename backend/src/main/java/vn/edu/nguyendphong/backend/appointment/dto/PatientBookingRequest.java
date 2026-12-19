package vn.edu.nguyendphong.backend.appointment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record  PatientBookingRequest(
        @NotNull(message = "Vui lòng chọn hồ sơ người khám")
        Integer informationId,

        @NotNull(message = "Vui lòng chọn khung giờ")
        Integer slotId,

        @Size(max = 2000, message = "Lý do khám không được quá 2000 ký tự")
        String reason
) {
}
