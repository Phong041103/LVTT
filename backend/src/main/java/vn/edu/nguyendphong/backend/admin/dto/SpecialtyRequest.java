package vn.edu.nguyendphong.backend.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record  SpecialtyRequest(
        @NotBlank
        @Size(max = 255)
        String name,

        String description
) {
}
