
package vn.edu.nguyendphong.backend.appointment;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.web.bind.annotation.*;

import vn.edu.nguyendphong.backend.appointment.dto.*;
import vn.edu.nguyendphong.backend.patient.dto.PatientMedicalRecordResponse;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patient/appointments")
@PreAuthorize("hasRole('PATIENT')")
public class PatientAppointmentController {

    private final PatientAppointmentService appointmentService;

    public PatientAppointmentController(
            PatientAppointmentService appointmentService
    ) {
        this.appointmentService = appointmentService;
    }

    // ==========================================
    // LẤY DANH SÁCH LỊCH HẸN
    // ==========================================

    @GetMapping
    public List<PatientAppointmentResponse> getMyAppointments(
            @AuthenticationPrincipal UserDetails user
    ) {
        return appointmentService.getMyAppointments(
                user.getUsername()
        );
    }

    // ==========================================
    // CHI TIẾT LỊCH HẸN
    // ==========================================

    @GetMapping("/{appointmentId}")
    public PatientAppointmentResponse getAppointmentDetail(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Integer appointmentId
    ) {
        return appointmentService.getAppointmentDetail(
                user.getUsername(),
                appointmentId
        );
    }

    // ==========================================
    // HỦY LỊCH
    // ==========================================

    @PatchMapping("/{appointmentId}/cancel")
    public PatientAppointmentResponse cancelAppointment(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Integer appointmentId
    ) {
        return appointmentService.cancelAppointment(
                user.getUsername(),
                appointmentId
        );
    }

    // ==========================================
    // LẤY KHUNG GIỜ CÓ THỂ ĐỔI
    // ==========================================

    @GetMapping("/{appointmentId}/available-slots")
    public List<PatientAvailableSlotResponse> getAvailableSlots(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Integer appointmentId
    ) {
        return appointmentService.getAvailableSlots(
                user.getUsername(),
                appointmentId
        );
    }

    // ==========================================
    // ĐỔI LỊCH
    // ==========================================

    @PatchMapping("/{appointmentId}/reschedule")
    public PatientAppointmentResponse rescheduleAppointment(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Integer appointmentId,
            @Valid @RequestBody PatientRescheduleRequest request
    ) {
        return appointmentService.rescheduleAppointment(
                user.getUsername(),
                appointmentId,
                request.slotId()
        );
    }

    @GetMapping("/{appointmentId}/medical-record")
    public PatientMedicalRecordResponse getMedicalRecord(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable Integer appointmentId
    ) {
        return appointmentService.getMedicalRecord(
                user.getUsername(),
                appointmentId
        );
    }
}
