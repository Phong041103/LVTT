
package vn.edu.nguyendphong.backend.payment;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/vnpay")
public class VnpayController {

    private final VnpayService vnpayService;

    public VnpayController(VnpayService vnpayService) {
        this.vnpayService = vnpayService;
    }

    // ==========================================
    // IPN - SERVER TO SERVER
    // ==========================================

    @GetMapping("/ipn")
    public ResponseEntity<Map<String, String>> ipn(
            @RequestParam Map<String, String> params
    ) {

        Map<String, String> result =
                vnpayService.processIpn(params);

        return ResponseEntity.ok(result);
    }

    // ==========================================
// KIỂM TRA TRẠNG THÁI THANH TOÁN
// ==========================================

    @GetMapping("/status")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<Map<String, String>> paymentStatus(
            @RequestParam String orderCode,
            @AuthenticationPrincipal UserDetails user
    ) {

        String status = vnpayService.getPaymentStatus(
                orderCode,
                user.getUsername()
        );

        return ResponseEntity.ok(
                Map.of("status", status)
        );
    }

    // ==========================================
    // RETURN - CHUYỂN KHÁCH VỀ WEBSITE
    // ==========================================

    @GetMapping("/return")
    public void paymentReturn(
            @RequestParam Map<String, String> params,
            HttpServletResponse response
    ) throws IOException {

        boolean valid =
                vnpayService.isValidReturn(params);

        String result;

        if (!valid) {
            result = "invalid";

        } else if (
                "00".equals(params.get("vnp_ResponseCode"))
                        && "00".equals(params.get("vnp_TransactionStatus"))
        ) {
            // Chỉ thông báo đang xác nhận.
            // IPN mới là nguồn cập nhật database.
            result = "processing";

        } else {
            result = "failed";
        }

        String orderCode = params.getOrDefault(
                "vnp_TxnRef",
                ""
        );

        String redirectUrl =
                vnpayService.getFrontendUrl()
                        .replaceAll("/+$", "")
                        + "/payment/result"
                        + "?result=" + result
                        + "&orderCode="
                        + URLEncoder.encode(
                        orderCode,
                        StandardCharsets.UTF_8
                );

        response.sendRedirect(redirectUrl);
    }
}
