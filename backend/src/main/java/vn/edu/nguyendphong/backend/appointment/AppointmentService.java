
package vn.edu.nguyendphong.backend.appointment;

import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.appointment.dto.PatientBookingRequest;
import vn.edu.nguyendphong.backend.appointment.dto.PatientBookingResponse;
import vn.edu.nguyendphong.backend.doctor.Doctor;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.payment.Payment;
import vn.edu.nguyendphong.backend.payment.PaymentRepository;
import vn.edu.nguyendphong.backend.payment.VnpayService;
import vn.edu.nguyendphong.backend.schedule.TimeSlot;
import vn.edu.nguyendphong.backend.schedule.TimeSlotRepository;
import vn.edu.nguyendphong.backend.user.AppUser;
import vn.edu.nguyendphong.backend.user.UserRepository;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@Service
public class AppointmentService {

    private static final ZoneId VIETNAM_ZONE =
            ZoneId.of("Asia/Ho_Chi_Minh");

    private static final int HOLD_MINUTES = 15;

    private final AppointmentRepository appointmentRepository;
    private final InformationRepository informationRepository;
    private final TimeSlotRepository timeSlotRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final VnpayService vnpayService;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            InformationRepository informationRepository,
            TimeSlotRepository timeSlotRepository,
            PaymentRepository paymentRepository,
            UserRepository userRepository, VnpayService vnpayService
    ) {
        this.appointmentRepository = appointmentRepository;
        this.informationRepository = informationRepository;
        this.timeSlotRepository = timeSlotRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.vnpayService = vnpayService;
    }

    // ==========================================
    // 1. LẤY TÀI KHOẢN BỆNH NHÂN
    // ==========================================

    private AppUser getPatient(String email) {

        AppUser user = userRepository
                .findByEmailIgnoreCase(email.trim())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy tài khoản."
                        )
                );

        if (!"PATIENT".equalsIgnoreCase(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chức năng này chỉ dành cho bệnh nhân."
            );
        }

        if (!"active".equalsIgnoreCase(user.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tài khoản của bạn không hoạt động."
            );
        }

        return user;
    }

    // ==========================================
    // 2. TẠO LỊCH HẸN
    // ==========================================

    @Transactional
    public PatientBookingResponse createBooking(
            String email,
            PatientBookingRequest request,
            String clientIp
    ) {

        if (request == null
                || request.informationId() == null
                || request.slotId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn hồ sơ và khung giờ khám."
            );
        }

        AppUser user = getPatient(email);

        // 1. Kiểm tra hồ sơ thuộc tài khoản đang đăng nhập
        Information information = informationRepository
                .findByIdAndUser_Id(
                        request.informationId(),
                        user.getId()
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy hồ sơ bệnh nhân."
                        )
                );

        // 2. Khóa khung giờ để tránh hai người đặt cùng lúc
        TimeSlot slot = timeSlotRepository
                .findByIdForUpdate(request.slotId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy khung giờ khám."
                        )
                );

        // 3. Kiểm tra trạng thái khung giờ
        if (!"available".equalsIgnoreCase(slot.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Khung giờ này vừa được người khác đặt."
            );
        }

        Doctor doctor = slot.getSchedule().getDoctor();

        if (!"active".equalsIgnoreCase(
                doctor.getUser().getStatus()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bác sĩ hiện không hoạt động."
            );
        }

        // 4. Kiểm tra thời gian khám
        LocalDateTime now = LocalDateTime.now(VIETNAM_ZONE);

        LocalDateTime appointmentTime = LocalDateTime.of(
                slot.getSchedule().getDate(),
                slot.getStartTime()
        );

        if (!appointmentTime.isAfter(now)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không thể đặt lịch trong quá khứ."
            );
        }

        // 5. Tạo mã đặt lịch
        String bookingCode = "LVTT-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 12)
                        .toUpperCase();

        // 6. Tạo Appointment
        Appointment appointment = new Appointment(
                bookingCode,
                information,
                slot,
                request.reason() == null
                        ? null
                        : request.reason().trim()
        );

        // Chờ thanh toán, chưa chuyển cho bác sĩ xử lý
        appointment.setStatus("awaiting_payment");

        Appointment savedAppointment =
                appointmentRepository.saveAndFlush(appointment);

        // 7. Tạo Payment chờ thanh toán
        String orderCode = "PAY-" +
                UUID.randomUUID()
                        .toString()
                        .replace("-", "")
                        .substring(0, 12)
                        .toUpperCase();

// Tạo Payment
        Payment payment = new Payment(
                savedAppointment,
                orderCode,
                doctor.getFee(),
                "VNPAY"
        );

        payment.setStatus("pending");

        paymentRepository.saveAndFlush(payment);

// Thời gian giữ chỗ 15 phút
        LocalDateTime holdExpiresAt =
                now.plusMinutes(HOLD_MINUTES);

// Tạo URL thanh toán từ VNPAY
        String paymentUrl = vnpayService.createPaymentUrl(
                payment,
                clientIp,
                now,
                holdExpiresAt
        );

// Lưu URL vào Payment
        payment.setPaymentUrl(paymentUrl);

        paymentRepository.saveAndFlush(payment);

        // 8. Đánh dấu khung giờ đã được giữ
        slot.setStatus("booked");

        String doctorName =
                doctor.getUser().getEmail();

        // Lấy tên hiển thị của bác sĩ nếu có
        List<Information> doctorProfiles =
                informationRepository.findAllByUser_Id(
                        doctor.getUser().getId()
                );

        if (!doctorProfiles.isEmpty()) {
            String profileName = doctorProfiles.get(0).getName();

            if (profileName != null && !profileName.isBlank()) {
                doctorName = profileName;
            }
        }

        return new PatientBookingResponse(
                savedAppointment.getId(),
                savedAppointment.getBookingCode(),
                savedAppointment.getStatus(),

                information.getId(),
                information.getName(),

                doctor.getId(),
                doctorName,
                doctor.getSpecialty().getName(),

                slot.getSchedule().getDate(),
                slot.getStartTime(),
                slot.getEndTime(),

                doctor.getFee(),
                payment.getStatus(),
                payment.getOrderCode(),
                payment.getPaymentUrl(),

                holdExpiresAt
        );
    }

    // ==========================================
    // 3. TỰ ĐỘNG GIẢI PHÓNG SAU 15 PHÚT
    // ==========================================

    @Scheduled(fixedDelay = 30000)
    @Transactional
    public void expireUnpaidBookings() {

        LocalDateTime deadline =
                LocalDateTime.now(VIETNAM_ZONE)
                        .minusMinutes(HOLD_MINUTES);

        List<Payment> candidates =
                paymentRepository.findByStatusAndCreatedAtBefore(
                        "pending",
                        deadline
                );

        for (Payment candidate : candidates) {

            if (candidate.getAppointment() == null) {
                continue;
            }

            Integer appointmentId =
                    candidate.getAppointment().getId();

            // Khóa lịch hẹn trước
            Appointment appointment =
                    appointmentRepository.findByIdForUpdate(appointmentId)
                            .orElse(null);

            if (appointment == null) {
                continue;
            }

            // Đọc và khóa lại Payment để lấy trạng thái mới nhất
            Payment payment =
                    paymentRepository.findByOrderCodeForUpdate(
                            candidate.getOrderCode()
                    ).orElse(null);

            if (payment == null
                    || !"pending".equalsIgnoreCase(payment.getStatus())) {
                continue;
            }

            // Chỉ giải phóng lịch đang chờ thanh toán
            if (!"awaiting_payment".equalsIgnoreCase(
                    appointment.getStatus()
            )) {
                continue;
            }

            TimeSlot slot = timeSlotRepository
                    .findByIdForUpdate(
                            appointment.getTimeSlot().getId()
                    )
                    .orElse(null);

            appointment.setStatus("cancelled");

            if (slot != null
                    && "booked".equalsIgnoreCase(slot.getStatus())) {
                slot.setStatus("available");
            }

            payment.setStatus("expired");
        }
    }
}
