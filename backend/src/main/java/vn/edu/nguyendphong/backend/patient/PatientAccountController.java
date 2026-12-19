
package vn.edu.nguyendphong.backend.patient;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import vn.edu.nguyendphong.backend.patient.dto.ChangePatientPasswordRequest;

@RestController
@RequestMapping("/api/patient/account")
@PreAuthorize("hasRole('PATIENT')")
public class PatientAccountController {

    private final PatientProfileService profileService;

    public PatientAccountController(
            PatientProfileService profileService
    ) {
        this.profileService = profileService;
    }

    @PutMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody ChangePatientPasswordRequest request
    ) {
        profileService.changePassword(
                user.getUsername(),
                request
        );
    }
}
