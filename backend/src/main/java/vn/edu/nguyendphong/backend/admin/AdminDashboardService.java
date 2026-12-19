package vn.edu.nguyendphong.backend.admin;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nguyendphong.backend.admin.dto.AdminDashboardResponse;
import vn.edu.nguyendphong.backend.appointment.AppointmentRepository;
import vn.edu.nguyendphong.backend.doctor.DoctorRepository;
import vn.edu.nguyendphong.backend.payment.PaymentRepository;
import vn.edu.nguyendphong.backend.specialty.SpecialtyRepository;
import vn.edu.nguyendphong.backend.user.UserRepository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final SpecialtyRepository specialtyRepository;
    private final AppointmentRepository appointmentRepository;
    private final PaymentRepository paymentRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            DoctorRepository doctorRepository,
            SpecialtyRepository specialtyRepository,
            AppointmentRepository appointmentRepository,
            PaymentRepository paymentRepository
    ) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.specialtyRepository = specialtyRepository;
        this.appointmentRepository = appointmentRepository;
        this.paymentRepository = paymentRepository;
    }


    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard(int month, int year) {

        // Kiểm tra tháng và năm
        if (month < 1 || month > 12 || year < 2000) {
            throw new IllegalArgumentException(
                    "Tháng hoặc năm thống kê không hợp lệ."
            );
        }

        // Xác định khoảng thời gian của tháng
        LocalDate startDate = LocalDate.of(year, month, 1);

        LocalDate endDate = startDate
                .plusMonths(1)
                .minusDays(1);

        LocalDateTime startDateTime = startDate.atStartOfDay();

        // Không bao gồm thời điểm bắt đầu tháng tiếp theo
        LocalDateTime endDateTime = startDate
                .plusMonths(1)
                .atStartOfDay();

        // Các số liệu tổng hiện có của hệ thống
        long patients = userRepository.countByRole("PATIENT");

        long doctors = doctorRepository.count();

        long users = userRepository.count();

        long specialties = specialtyRepository.count();

        // Tổng lịch khám trong tháng được chọn
        long appointments =
                appointmentRepository.countAppointmentsBetween(
                        startDate,
                        endDate
                );

        // Lịch đang chờ xử lý trong tháng
        long pending =
                appointmentRepository.countAppointmentsByStatusBetween(
                        "pending",
                        startDate,
                        endDate
                );

        // Số giao dịch thanh toán thành công trong tháng
        long paid =
                paymentRepository.countByStatusAndPaidAtRange(
                        "paid",
                        startDateTime,
                        endDateTime
                );

        // Doanh thu trong tháng
        BigDecimal revenue =
                paymentRepository.sumAmountByStatusAndPaidAtRange(
                        "paid",
                        startDateTime,
                        endDateTime
                );

        return new AdminDashboardResponse(
                patients,
                doctors,
                users,
                specialties,
                appointments,
                pending,
                paid,
                revenue == null ? BigDecimal.ZERO : revenue
        );
    }

}
