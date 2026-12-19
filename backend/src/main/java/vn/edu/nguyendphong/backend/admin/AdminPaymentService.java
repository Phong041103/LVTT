package vn.edu.nguyendphong.backend.admin;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.admin.dto.AdminPaymentResponse;
import vn.edu.nguyendphong.backend.appointment.Appointment;
import vn.edu.nguyendphong.backend.doctor.Doctor;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.payment.Payment;
import vn.edu.nguyendphong.backend.payment.PaymentRepository;
import vn.edu.nguyendphong.backend.schedule.Schedule;
import vn.edu.nguyendphong.backend.schedule.TimeSlot;

import java.util.Comparator;
import java.util.List;

@Service
public class AdminPaymentService {
    private final PaymentRepository paymentRepository;
    private final InformationRepository informationRepository;

    public AdminPaymentService(
            PaymentRepository paymentRepository,
            InformationRepository informationRepository
    ) {
        this.paymentRepository = paymentRepository;
        this.informationRepository = informationRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminPaymentResponse> getAllPayments() {

        return paymentRepository.findAll()
                .stream()
                .sorted(
                        Comparator.comparing(
                                Payment::getCreatedAt,
                                Comparator.nullsLast(Comparator.reverseOrder())
                        )
                )
                .map(this::toResponse)
                .toList();
    }

    private AdminPaymentResponse toResponse(Payment payment) {

        Appointment appointment = payment.getAppointment();

        String bookingCode = null;
        String patientName = null;
        String patientPhone = null;
        String doctorName = null;

        java.time.LocalDate appointmentDate = null;
        java.time.LocalTime appointmentTime = null;

        if (appointment != null) {

            bookingCode = appointment.getBookingCode();

            Information patient = appointment.getInformation();

            if (patient != null) {
                patientName = patient.getName();
                patientPhone = patient.getPhone();
            }

            TimeSlot slot = appointment.getTimeSlot();

            if (slot != null) {

                appointmentTime = slot.getStartTime();

                Schedule schedule = slot.getSchedule();

                if (schedule != null) {

                    appointmentDate = schedule.getDate();

                    Doctor doctor = schedule.getDoctor();

                    if (doctor != null && doctor.getUser() != null) {

                        doctorName = doctor.getUser().getEmail();

                        List<Information> doctorProfiles =
                                informationRepository.findAllByUser_Id(
                                        doctor.getUser().getId()
                                );

                        if (!doctorProfiles.isEmpty()
                                && doctorProfiles.get(0).getName() != null) {
                            doctorName = doctorProfiles.get(0).getName();
                        }
                    }
                }
            }
        }

        return new AdminPaymentResponse(
                payment.getId(),
                payment.getOrderCode(),
                bookingCode,
                patientName,
                patientPhone,
                doctorName,
                appointmentDate,
                appointmentTime,
                payment.getAmount(),
                payment.getCurrency(),
                payment.getPaymentMethod(),
                payment.getStatus(),
                payment.getTransactionCode(),
                payment.getCreatedAt(),
                payment.getPaidAt()
        );
    }

    @Transactional
    public void markRefunded(Integer paymentId) {

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy giao dịch thanh toán."
                ));

        String currentStatus = payment.getStatus() == null
                ? ""
                : payment.getStatus().trim().toLowerCase();

        // Chỉ cho phép hoàn tiền với giao dịch đã thanh toán
        // hoặc đang chờ hoàn tiền.
        if (!currentStatus.equals("paid")
                && !currentStatus.equals("refund_pending")) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ có thể hoàn tiền cho giao dịch đã thanh toán hoặc đang chờ hoàn tiền."
            );
        }

        // Chỉ thay đổi trạng thái, không thực hiện giao dịch VNPAY.
        payment.setStatus("refunded");

        paymentRepository.save(payment);
    }

}
