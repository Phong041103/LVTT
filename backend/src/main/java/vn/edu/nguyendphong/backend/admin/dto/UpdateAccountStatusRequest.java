package vn.edu.nguyendphong.backend.admin.dto;

import jakarta.validation.constraints.NotBlank;

public record  UpdateAccountStatusRequest(
        @NotBlank
        String status
) {
}
