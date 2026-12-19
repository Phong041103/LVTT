
package vn.edu.nguyendphong.backend.appointment;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import vn.edu.nguyendphong.backend.appointment.dto.PatientBookingRequest;
import vn.edu.nguyendphong.backend.appointment.dto.PatientBookingResponse;

@RestController
@RequestMapping("/api/patient/appointments")
@PreAuthorize("hasRole('PATIENT')")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(
            AppointmentService appointmentService
    ) {
        this.appointmentService = appointmentService;
    }

    // Bệnh nhân đặt lịch khám
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PatientBookingResponse createBooking(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody PatientBookingRequest request,
            HttpServletRequest httpRequest
    ) {
        return appointmentService.createBooking(
                user.getUsername(),
                request,
                httpRequest.getRemoteAddr()
        );
    }
}
