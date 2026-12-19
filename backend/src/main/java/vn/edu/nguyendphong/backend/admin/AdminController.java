package vn.edu.nguyendphong.backend.admin;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import vn.edu.nguyendphong.backend.admin.dto.CreateDoctorRequest;
import vn.edu.nguyendphong.backend.admin.dto.DoctorResponse;
import vn.edu.nguyendphong.backend.admin.dto.SpecialtyRequest;
import vn.edu.nguyendphong.backend.admin.dto.UpdateDoctorRequest;
import vn.edu.nguyendphong.backend.doctor.DoctorPhotoService;
import vn.edu.nguyendphong.backend.doctor.dto.DoctorPhotoResponse;
import vn.edu.nguyendphong.backend.specialty.Specialty;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final AdminService adminService;
    private final DoctorPhotoService doctorPhotoService;

    public AdminController(
            AdminService adminService, DoctorPhotoService doctorPhotoService
    ) {
        this.adminService = adminService;
        this.doctorPhotoService = doctorPhotoService;
    }

    // ==========================================
    // 1. LẤY DANH SÁCH BÁC SĨ
    // ==========================================

    @GetMapping("/doctors")
    public List<DoctorResponse> getDoctors() {

        return adminService.getAllDoctors();
    }

    // ==========================================
    // 2. TẠO TÀI KHOẢN BÁC SĨ
    // ==========================================

    @PostMapping("/doctors")
    @ResponseStatus(HttpStatus.CREATED)
    public DoctorResponse createDoctor(
            @Valid @RequestBody CreateDoctorRequest request
    ) {

        return adminService.createDoctor(request);
    }

    // Admin cập nhật ảnh đại diện bác sĩ
    @PostMapping(
            value = "/doctors/{id}/photo",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public DoctorPhotoResponse updateDoctorPhoto(
            @PathVariable Integer id,
            @RequestParam("photo") MultipartFile photo
    ) {
        String photoUrl = doctorPhotoService.updateDoctorPhoto(
                id,
                photo
        );

        return new DoctorPhotoResponse(photoUrl);
    }


    //sửa bs
    @PutMapping("/doctors/{id}")
    public DoctorResponse updateDoctor(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateDoctorRequest request
    ) {
        return adminService.updateDoctor(id, request);
    }

    //xóa bs

    @DeleteMapping("/doctors/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDoctor(
            @PathVariable Integer id
    ) {
        adminService.deleteDoctor(id);
    }

    // ==========================================
    // 3. LẤY DANH SÁCH CHUYÊN KHOA
    // ==========================================

    @GetMapping("/specialties")
    public List<Specialty> getSpecialties() {

        return adminService.getAllSpecialties();
    }

    // ==========================================
    // 4. THÊM CHUYÊN KHOA
    // ==========================================

    @PostMapping("/specialties")
    @ResponseStatus(HttpStatus.CREATED)
    public Specialty createSpecialty(
            @Valid @RequestBody SpecialtyRequest request
    ) {

        return adminService.addSpecialty(request);
    }

    // CẬP NHẬT CHUYÊN KHOA
    @PutMapping("/specialties/{id}")
    public Specialty updateSpecialty(
            @PathVariable Integer id,
            @Valid @RequestBody SpecialtyRequest request
    ) {
        return adminService.updateSpecialty(id, request);
    }


    // XÓA CHUYÊN KHOA
    @DeleteMapping("/specialties/{id}")
    public ResponseEntity<?> deleteSpecialty(
            @PathVariable Integer id
    ) {
        try {
            adminService.deleteSpecialty(id);

            return ResponseEntity.noContent().build();

        } catch (ResponseStatusException ex) {

            String message = ex.getReason() != null
                    ? ex.getReason()
                    : "Không thể thực hiện yêu cầu.";

            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(Map.of("message", message));
        }
    }
}
