
package vn.edu.nguyendphong.backend.payment;

import jakarta.persistence.LockModeType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.appointment.Appointment;
import vn.edu.nguyendphong.backend.appointment.AppointmentRepository;
import vn.edu.nguyendphong.backend.schedule.TimeSlot;
import vn.edu.nguyendphong.backend.schedule.TimeSlotRepository;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class VnpayService {

    private static final ZoneId ZONE =
            ZoneId.of("Asia/Ho_Chi_Minh");

    private static final int HOLD_MINUTES = 15;

    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final PaymentRepository paymentRepository;
    private final AppointmentRepository appointmentRepository;
    private final TimeSlotRepository timeSlotRepository;

    @Value("${vnpay.payment-url}")
    private String paymentUrl;

    @Value("${vnpay.tmn-code:}")
    private String tmnCode;

    @Value("${vnpay.hash-secret:}")
    private String hashSecret;

    @Value("${vnpay.return-url}")
    private String returnUrl;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    public VnpayService(
            PaymentRepository paymentRepository,
            AppointmentRepository appointmentRepository,
            TimeSlotRepository timeSlotRepository
    ) {
        this.paymentRepository = paymentRepository;
        this.appointmentRepository = appointmentRepository;
        this.timeSlotRepository = timeSlotRepository;
    }

    // ==========================================
    // 1. KIỂM TRA CẤU HÌNH
    // ==========================================

    private void checkConfiguration() {

        if (tmnCode == null || tmnCode.isBlank()
                || hashSecret == null || hashSecret.isBlank()
                || paymentUrl == null || paymentUrl.isBlank()
                || returnUrl == null || returnUrl.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "VNPAY chưa được cấu hình. Hãy kiểm tra TmnCode và HashSecret."
            );
        }
    }

    // ==========================================
    // 2. TẠO URL THANH TOÁN
    // ==========================================

    public String createPaymentUrl(
            Payment payment,
            String clientIp,
            LocalDateTime createdAt,
            LocalDateTime expireAt
    ) {

        checkConfiguration();

        if (payment.getAmount() == null
                || payment.getAmount().compareTo(
                new BigDecimal("5000")
        ) < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số tiền thanh toán qua VNPAY tối thiểu là 5.000 VNĐ."
            );
        }

        long amount;

        try {
            amount = payment.getAmount()
                    .movePointRight(2)
                    .longValueExact();
        } catch (ArithmeticException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Số tiền thanh toán không hợp lệ."
            );
        }

        Map<String, String> params = new TreeMap<>();

        params.put("vnp_Version", "2.1.0");
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", tmnCode);
        params.put("vnp_Amount", String.valueOf(amount));
        params.put("vnp_CurrCode", "VND");

        params.put(
                "vnp_TxnRef",
                payment.getOrderCode()
        );

        params.put(
                "vnp_OrderInfo",
                "Thanh toan lich kham "
                        + payment.getAppointment().getBookingCode()
        );

        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");

        params.put("vnp_ReturnUrl", returnUrl);

        params.put(
                "vnp_IpAddr",
                normalizeIp(clientIp)
        );

        params.put(
                "vnp_CreateDate",
                createdAt.format(DATE_FORMAT)
        );

        params.put(
                "vnp_ExpireDate",
                expireAt.format(DATE_FORMAT)
        );

        // Tạo chữ ký HMACSHA512
        String secureHash = hmacSHA512(
                hashSecret,
                buildHashData(params)
        );

        // Tạo query string
        String queryString = params.entrySet()
                .stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry ->
                        encode(entry.getKey())
                                + "="
                                + encode(entry.getValue())
                )
                .collect(Collectors.joining("&"));

        return paymentUrl
                + "?"
                + queryString
                + "&vnp_SecureHash="
                + secureHash;
    }

    // ==========================================
    // 3. CHUẨN HÓA IP
    // ==========================================

    private String normalizeIp(String ip) {

        if (ip == null || ip.isBlank()) {
            return "127.0.0.1";
        }

        if ("0:0:0:0:0:0:0:1".equals(ip)
                || "::1".equals(ip)) {
            return "127.0.0.1";
        }

        return ip;
    }

    // ==========================================
    // 4. ENCODE URL
    // ==========================================

    private String encode(String value) {
        return URLEncoder.encode(
                value,
                StandardCharsets.UTF_8
        );
    }

    // ==========================================
    // 5. TẠO CHUỖI HASH
    // ==========================================

    private String buildHashData(
            Map<String, String> params
    ) {

        return params.entrySet()
                .stream()
                .filter(entry ->
                        entry.getValue() != null
                                && !entry.getValue().isEmpty()
                )
                .filter(entry ->
                        !"vnp_SecureHash".equals(entry.getKey())
                                && !"vnp_SecureHashType".equals(entry.getKey())
                )
                .sorted(Map.Entry.comparingByKey())
                .map(entry ->
                        encode(entry.getKey())
                                + "="
                                + encode(entry.getValue())
                )
                .collect(Collectors.joining("&"));
    }

    // ==========================================
    // 6. HMAC SHA512
    // ==========================================

    private String hmacSHA512(
            String key,
            String data
    ) {

        try {

            Mac hmac = Mac.getInstance("HmacSHA512");

            SecretKeySpec secretKey =
                    new SecretKeySpec(
                            key.getBytes(StandardCharsets.UTF_8),
                            "HmacSHA512"
                    );

            hmac.init(secretKey);

            byte[] bytes = hmac.doFinal(
                    data.getBytes(StandardCharsets.UTF_8)
            );

            StringBuilder result = new StringBuilder();

            for (byte b : bytes) {
                result.append(
                        String.format("%02x", b & 0xff)
                );
            }

            return result.toString();

        } catch (Exception ex) {

            throw new IllegalStateException(
                    "Không thể tạo chữ ký VNPAY.",
                    ex
            );
        }
    }

    // ==========================================
    // 7. XÁC THỰC CHỮ KÝ VNPAY
    // ==========================================

    public boolean verifySignature(
            Map<String, String> params
    ) {

        try {

            if (params == null) {
                return false;
            }

            String receivedHash =
                    params.get("vnp_SecureHash");

            if (receivedHash == null
                    || receivedHash.isBlank()) {
                return false;
            }

            TreeMap<String, String> data =
                    new TreeMap<>(params);

            data.remove("vnp_SecureHash");
            data.remove("vnp_SecureHashType");

            String calculatedHash = hmacSHA512(
                    hashSecret,
                    buildHashData(data)
            );

            return MessageDigest.isEqual(
                    calculatedHash
                            .toLowerCase()
                            .getBytes(StandardCharsets.UTF_8),

                    receivedHash
                            .toLowerCase()
                            .getBytes(StandardCharsets.UTF_8)
            );

        } catch (Exception ex) {
            return false;
        }
    }

    // ==========================================
    // 8. KIỂM TRA RETURN URL
    // ==========================================

    public boolean isValidReturn(
            Map<String, String> params
    ) {

        return verifySignature(params)
                && tmnCode.equals(
                params.get("vnp_TmnCode")
        );
    }

    public String getFrontendUrl() {
        return frontendUrl;
    }
// KIỂM TRA TRẠNG THÁI THANH TOÁN

    @Transactional(readOnly = true)
    public String getPaymentStatus(
            String orderCode,
            String email
    ) {

        Payment payment = paymentRepository
                .findOwnedPaymentByOrderCode(orderCode, email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy giao dịch thanh toán."
                ));

        return payment.getStatus();
    }

    // ==========================================
    // 9. XỬ LÝ IPN
    // ==========================================

    @Transactional
    public Map<String, String> processIpn(
            Map<String, String> params
    ) {

        // Chưa xác thực chữ ký thì không cập nhật database
        if (!verifySignature(params)) {
            return response("97", "Invalid signature");
        }

        // Kiểm tra merchant
        if (!tmnCode.equals(params.get("vnp_TmnCode"))) {
            return response("97", "Invalid merchant");
        }

        String orderCode = params.get("vnp_TxnRef");

        if (orderCode == null || orderCode.isBlank()) {
            return response("01", "Order not found");
        }

        // Khóa Payment để tránh IPN xử lý song song
        Payment payment = paymentRepository
                .findByOrderCodeForUpdate(orderCode)
                .orElse(null);

        if (payment == null) {
            return response("01", "Order not found");
        }

        // Kiểm tra số tiền VNPAY gửi về
        try {

            long receivedAmount = Long.parseLong(
                    params.get("vnp_Amount")
            );

            long expectedAmount = payment.getAmount()
                    .movePointRight(2)
                    .longValueExact();

            if (receivedAmount != expectedAmount) {
                return response("04", "Invalid amount");
            }

        } catch (Exception ex) {
            return response("04", "Invalid amount");
        }

        // Giao dịch đã được xử lý trước đó
        String currentPaymentStatus = payment.getStatus();

        if ("paid".equalsIgnoreCase(currentPaymentStatus)
                || "paid_late".equalsIgnoreCase(currentPaymentStatus)
                || "review_required".equalsIgnoreCase(currentPaymentStatus)) {

            return response("02", "Order already confirmed");
        }

        Appointment appointment = appointmentRepository
                .findByIdForUpdate(
                        payment.getAppointment().getId()
                )
                .orElse(null);

        if (appointment == null) {
            return response("01", "Appointment not found");
        }

        String responseCode =
                params.get("vnp_ResponseCode");

        String transactionStatus =
                params.get("vnp_TransactionStatus");

        String transactionCode =
                params.get("vnp_TransactionNo");

        if (transactionCode == null
                || transactionCode.isBlank()) {

            transactionCode = params.get("vnp_BankTranNo");
        }

        LocalDateTime paidAt = parsePayDate(
                params.get("vnp_PayDate")
        );

        // ======================================
        // GIAO DỊCH THÀNH CÔNG BÌNH THƯỜNG
        // ======================================

        if ("00".equals(responseCode)
                && "00".equals(transactionStatus)) {

            LocalDateTime createdAt = payment.getCreatedAt();

            boolean withinHoldTime =
                    createdAt == null
                            || !paidAt.isAfter(
                            createdAt.plusMinutes(HOLD_MINUTES)
                    );

            boolean appointmentWaiting =
                    "awaiting_payment".equalsIgnoreCase(
                            appointment.getStatus()
                    );

            if ("pending".equalsIgnoreCase(currentPaymentStatus)
                    && appointmentWaiting
                    && withinHoldTime) {

                payment.setStatus("paid");

                appointment.setStatus("pending");

            } else {

                // Thanh toán đến sau khi lịch đã hết hạn
                // Không tự động khôi phục khung giờ.
                payment.setStatus("paid_late");

                if (appointmentWaiting) {
                    appointment.setStatus("cancelled");
                    releaseSlot(appointment);
                }
            }

            payment.setTransactionCode(transactionCode);
            payment.setPaidAt(paidAt);

            return response("00", "Confirm Success");
        }

        // ======================================
        // BỊ VNPAY ĐÁNH DẤU GIAO DỊCH NGHI NGỜ
        // Mã 07: đã trừ tiền nhưng cần đối soát
        // ======================================

        if ("07".equals(responseCode)
                && "00".equals(transactionStatus)) {

            payment.setStatus("review_required");
            payment.setTransactionCode(transactionCode);
            payment.setPaidAt(paidAt);

            // Giữ lịch để Admin kiểm tra giao dịch
            if ("awaiting_payment".equalsIgnoreCase(
                    appointment.getStatus()
            )) {
                appointment.setStatus("pending");
            }

            return response("00", "Payment requires review");
        }

        // ======================================
        // GIAO DỊCH THẤT BẠI
        // ======================================

        if ("pending".equalsIgnoreCase(currentPaymentStatus)) {

            payment.setStatus("failed");

            if ("awaiting_payment".equalsIgnoreCase(
                    appointment.getStatus()
            )) {

                appointment.setStatus("cancelled");

                releaseSlot(appointment);
            }
        }

        return response("00", "Confirm Success");
    }

    // ==========================================
    // 10. GIẢI PHÓNG KHUNG GIỜ
    // ==========================================

    private void releaseSlot(Appointment appointment) {

        TimeSlot slot = timeSlotRepository
                .findByIdForUpdate(
                        appointment.getTimeSlot().getId()
                )
                .orElse(null);

        if (slot != null
                && "booked".equalsIgnoreCase(slot.getStatus())) {

            slot.setStatus("available");
        }
    }

    // ==========================================
    // 11. ĐỌC THỜI GIAN VNPAY TRẢ VỀ
    // ==========================================

    private LocalDateTime parsePayDate(String value) {

        if (value != null && value.matches("\\d{14}")) {

            try {
                return LocalDateTime.parse(value, DATE_FORMAT);
            } catch (Exception ignored) {
                // Dùng thời gian hiện tại nếu dữ liệu không hợp lệ
            }
        }

        return LocalDateTime.now(ZONE);
    }

    // ==========================================
    // 12. TẠO RESPONSE IPN
    // ==========================================

    private Map<String, String> response(
            String code,
            String message
    ) {

        return Map.of(
                "RspCode", code,
                "Message", message
        );
    }
}
