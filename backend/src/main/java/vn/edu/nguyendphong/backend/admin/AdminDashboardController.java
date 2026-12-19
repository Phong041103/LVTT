package vn.edu.nguyendphong.backend.admin;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import vn.edu.nguyendphong.backend.admin.dto.AdminDashboardResponse;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin/dashboard")
@PreAuthorize("hasRole('ADMIN')")
public class AdminDashboardController {
    private final AdminDashboardService dashboardService;

    public AdminDashboardController(
            AdminDashboardService dashboardService
    ) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public AdminDashboardResponse getDashboard(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year
    ) {

        LocalDate today = LocalDate.now();

        int selectedMonth = month != null
                ? month
                : today.getMonthValue();

        int selectedYear = year != null
                ? year
                : today.getYear();

        return dashboardService.getDashboard(
                selectedMonth,
                selectedYear
        );
    }
}
