
package vn.edu.nguyendphong.backend.patient;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.web.bind.annotation.*;

import vn.edu.nguyendphong.backend.patient.dto.PatientProfileRequest;
import vn.edu.nguyendphong.backend.patient.dto.PatientProfileResponse;

import java.util.List;

@RestController
@RequestMapping("/api/patient/profiles")
@PreAuthorize("hasRole('PATIENT')")
public class PatientProfileController {

    private final PatientProfileService profileService;

    public PatientProfileController(
            PatientProfileService profileService
    ) {
        this.profileService = profileService;
    }

    // 1. Lấy tất cả hồ sơ
    @GetMapping
    public List<PatientProfileResponse> getMyProfiles(
            @AuthenticationPrincipal UserDetails user
    ) {
        return profileService.getMyProfiles(
                user.getUsername()
        );
    }

    // 2. Thêm hồ sơ
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PatientProfileResponse createProfile(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody PatientProfileRequest request
    ) {
        return profileService.createProfile(
                user.getUsername(),
                request
        );
    }

    // 3. Sửa hồ sơ
    @PutMapping("/{profileId}")
    public PatientProfileResponse updateProfile(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Integer profileId,
            @Valid @RequestBody PatientProfileRequest request
    ) {
        return profileService.updateProfile(
                user.getUsername(),
                profileId,
                request
        );
    }

    // 4. Chọn hồ sơ chính
    @PatchMapping("/{profileId}/primary")
    public PatientProfileResponse setPrimaryProfile(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Integer profileId
    ) {
        return profileService.setPrimaryProfile(
                user.getUsername(),
                profileId
        );
    }

    // 5. Xóa hồ sơ người thân
    @DeleteMapping("/{profileId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProfile(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Integer profileId
    ) {
        profileService.deleteProfile(
                user.getUsername(),
                profileId
        );
    }
}
