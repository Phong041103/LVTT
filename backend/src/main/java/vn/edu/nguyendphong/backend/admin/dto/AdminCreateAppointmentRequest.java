package vn.edu.nguyendphong.backend.admin.dto;

public record  AdminCreateAppointmentRequest(
        Integer informationId,
        Integer slotId,
        String reason
) {
}
