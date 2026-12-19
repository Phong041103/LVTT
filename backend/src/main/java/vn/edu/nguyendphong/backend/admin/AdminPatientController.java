package vn.edu.nguyendphong.backend.admin;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.edu.nguyendphong.backend.admin.dto.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/patients")
@PreAuthorize("hasRole('ADMIN')")
public class AdminPatientController {
    private final AdminPatientService patientService;
    private final AdminPatientCreateService createPatientService;

    public AdminPatientController(
            AdminPatientService patientService, AdminPatientCreateService createPatientService
    ) {
        this.patientService = patientService;
        this.createPatientService = createPatientService;
    }

    @GetMapping
    public List<PatientAdminResponse> getPatients() {
        return patientService.getPatients();
    }

    @PutMapping("/{id}")
    public PatientAdminResponse updatePatient(
            @PathVariable Integer id,
            @Valid @RequestBody UpdatePatientRequest request
    ) {
        return patientService.updatePatient(id, request);
    }

    @PostMapping
    public CreatePatientResponse createPatient(
            @RequestBody CreatePatientRequest request
    ) {
        return createPatientService.createPatient(request);
    }

    @GetMapping("/account-options")
    public List<PatientAccountOption> searchAccounts(
            @RequestParam("keyword") String keyword
    ) {
        return createPatientService.searchAccounts(keyword);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deletePatient(
            @PathVariable Integer id
    ) {
        patientService.deletePatient(id);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Xóa hồ sơ bệnh nhân thành công."
                )
        );
    }
}
