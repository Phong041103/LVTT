package vn.edu.nguyendphong.backend.admin.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record  AdminPaymentResponse(
        Integer id,
        String orderCode,
        String bookingCode,
        String patientName,
        String patientPhone,
        String doctorName,
        LocalDate appointmentDate,
        LocalTime appointmentTime,
        BigDecimal amount,
        String currency,
        String paymentMethod,
        String status,
        String transactionCode,
        LocalDateTime createdAt,
        LocalDateTime paidAt
) {
}
