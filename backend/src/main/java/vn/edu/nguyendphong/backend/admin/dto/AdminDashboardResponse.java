package vn.edu.nguyendphong.backend.admin.dto;

import java.math.BigDecimal;

public record  AdminDashboardResponse(
        long totalPatients,
        long totalDoctors,
        long totalUsers,
        long totalSpecialties,
        long totalAppointments,
        long pendingAppointments,
        long paidPayments,
        BigDecimal totalRevenue
) {
}
