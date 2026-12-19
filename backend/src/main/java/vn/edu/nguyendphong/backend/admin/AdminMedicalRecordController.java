package vn.edu.nguyendphong.backend.admin;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nguyendphong.backend.admin.dto.AdminMedicalRecordResponse;

import java.util.List;

@RestController
@RequestMapping("/api/admin/medical-records")
@PreAuthorize("hasRole('ADMIN')")
public class AdminMedicalRecordController {
    private final AdminMedicalRecordService medicalRecordService;

    public AdminMedicalRecordController(
            AdminMedicalRecordService medicalRecordService
    ) {
        this.medicalRecordService = medicalRecordService;
    }

    @GetMapping
    public List<AdminMedicalRecordResponse> getAllMedicalRecords() {
        return medicalRecordService.getAllMedicalRecords();
    }

}
