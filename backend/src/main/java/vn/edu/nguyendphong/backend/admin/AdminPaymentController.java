package vn.edu.nguyendphong.backend.admin;


import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.edu.nguyendphong.backend.admin.dto.AdminPaymentResponse;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/payments")
@PreAuthorize("hasRole('ADMIN')")
public class AdminPaymentController {
    private final AdminPaymentService paymentService;

    public AdminPaymentController(
            AdminPaymentService paymentService
    ) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public List<AdminPaymentResponse> getAllPayments() {
        return paymentService.getAllPayments();
    }

    @PatchMapping("/{paymentId}/refund")
    public ResponseEntity<Map<String, String>> markRefunded(
            @PathVariable Integer paymentId
    ) {

        paymentService.markRefunded(paymentId);

        return ResponseEntity.ok(
                Map.of(
                        "status", "refunded",
                        "message", "Cập nhật trạng thái hoàn tiền thành công."
                )
        );
    }

}
