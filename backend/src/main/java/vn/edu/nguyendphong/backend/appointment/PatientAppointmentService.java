
package vn.edu.nguyendphong.backend.appointment;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyendphong.backend.appointment.dto.*;
import vn.edu.nguyendphong.backend.doctor.Doctor;
import vn.edu.nguyendphong.backend.medicalrecord.MedicalRecord;
import vn.edu.nguyendphong.backend.medicalrecord.MedicalRecordRepository;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.patient.dto.PatientMedicalRecordResponse;
import vn.edu.nguyendphong.backend.payment.Payment;
import vn.edu.nguyendphong.backend.payment.PaymentRepository;
import vn.edu.nguyendphong.backend.schedule.TimeSlot;
import vn.edu.nguyendphong.backend.schedule.TimeSlotRepository;
import vn.edu.nguyendphong.backend.user.AppUser;
import vn.edu.nguyendphong.backend.user.UserRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class PatientAppointmentService {

    private static final ZoneId ZONE =
            ZoneId.of("Asia/Ho_Chi_Minh");

    private static final Set<String> CANCELLABLE_STATUSES =
            Set.of("pending", "confirmed", "awaiting_payment");

    private static final Set<String> RESCHEDULABLE_STATUSES =
            Set.of("pending", "confirmed");

    private final AppointmentRepository appointmentRepository;
    private final PaymentRepository paymentRepository;
    private final TimeSlotRepository timeSlotRepository;
    private final InformationRepository informationRepository;
    private final UserRepository userRepository;
    private final MedicalRecordRepository medicalRecordRepository;

    public PatientAppointmentService(
            AppointmentRepository appointmentRepository,
            PaymentRepository paymentRepository,
            TimeSlotRepository timeSlotRepository,
            InformationRepository informationRepository,
            UserRepository userRepository, MedicalRecordRepository medicalRecordRepository
    ) {
        this.appointmentRepository = appointmentRepository;
        this.paymentRepository = paymentRepository;
        this.timeSlotRepository = timeSlotRepository;
        this.informationRepository = informationRepository;
        this.userRepository = userRepository;
        this.medicalRecordRepository = medicalRecordRepository;
    }

    // ==========================================
    // LẤY TÀI KHOẢN BỆNH NHÂN
    // ==========================================

    private AppUser getPatient(String email) {

        AppUser user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy tài khoản."
                ));

        if (!"PATIENT".equalsIgnoreCase(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chức năng chỉ dành cho bệnh nhân."
            );
        }

        if (!"active".equalsIgnoreCase(user.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tài khoản của bạn hiện không hoạt động."
            );
        }

        return user;
    }

    // ==========================================
    // KIỂM TRA QUYỀN SỞ HỮU LỊCH HẸN
    // ==========================================

    private Appointment getOwnedAppointment(
            Integer appointmentId,
            Integer userId,
            boolean lock
    ) {

        Appointment appointment = lock
                ? appointmentRepository.findByIdForUpdate(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch hẹn."
                ))
                : appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch hẹn."
                ));

        Integer ownerId = appointment.getInformation()
                .getUser()
                .getId();

        if (!ownerId.equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền truy cập lịch hẹn này."
            );
        }

        return appointment;
    }

    // ==========================================
    // TÍNH THỜI ĐIỂM KHÁM
    // ==========================================

    private LocalDateTime getAppointmentDateTime(
            Appointment appointment
    ) {
        TimeSlot slot = appointment.getTimeSlot();

        return LocalDateTime.of(
                slot.getSchedule().getDate(),
                slot.getStartTime()
        );
    }

    // ==========================================
    // KIỂM TRA QUY TẮC 24 GIỜ
    // ==========================================

    private void check24HourRule(Appointment appointment) {

        LocalDateTime now = LocalDateTime.now(ZONE);

        LocalDateTime appointmentTime =
                getAppointmentDateTime(appointment);

        if (!appointmentTime.isAfter(now.plusHours(24))) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được đổi hoặc hủy lịch trước giờ khám ít nhất 24 giờ."
            );
        }
    }

    // ==========================================
    // LẤY KHOẢN THANH TOÁN MỚI NHẤT
    // ==========================================

    private Payment getLatestPayment(Integer appointmentId) {

        return paymentRepository
                .findByAppointment_Id(appointmentId)
                .stream()
                .max(
                        Comparator.comparing(
                                Payment::getCreatedAt,
                                Comparator.nullsFirst(
                                        Comparator.naturalOrder()
                                )
                        )
                )
                .orElse(null);
    }

    // ==========================================
    // CHUYỂN ENTITY SANG DTO
    // ==========================================

    private PatientAppointmentResponse toResponse(
            Appointment appointment
    ) {

        Information patient = appointment.getInformation();

        TimeSlot slot = appointment.getTimeSlot();

        Doctor doctor = slot.getSchedule().getDoctor();

        Payment payment = getLatestPayment(appointment.getId());

        Information doctorInformation =
                informationRepository
                        .findFirstByUser_IdOrderByIdAsc(
                                doctor.getUser().getId()
                        )
                        .orElse(null);

        String doctorName = doctorInformation != null
                && doctorInformation.getName() != null
                && !doctorInformation.getName().isBlank()
                ? doctorInformation.getName()
                : doctor.getUser().getEmail();

        LocalDateTime now = LocalDateTime.now(ZONE);

        boolean before24Hours =
                getAppointmentDateTime(appointment)
                        .isAfter(now.plusHours(24));

        String status = appointment.getStatus() == null
                ? ""
                : appointment.getStatus().toLowerCase(Locale.ROOT);

        boolean canCancel =
                before24Hours
                        && CANCELLABLE_STATUSES.contains(status);

        boolean canReschedule =
                before24Hours
                        && RESCHEDULABLE_STATUSES.contains(status);

        return new PatientAppointmentResponse(
                appointment.getId(),
                appointment.getBookingCode(),

                patient.getName(),
                patient.getPhone(),

                doctor.getId(),
                doctorName,
                doctor.getSpecialty().getName(),

                slot.getSchedule().getDate(),
                slot.getStartTime(),
                slot.getEndTime(),

                appointment.getReason(),
                appointment.getStatus(),

                payment == null
                        ? "not_created"
                        : payment.getStatus(),

                payment == null
                        ? doctor.getFee()
                        : payment.getAmount(),

                payment == null
                        ? null
                        : payment.getPaymentMethod(),

                payment == null
                        ? null
                        : payment.getPaymentUrl(),

                canCancel,
                canReschedule,

                // Chỉ hiển thị kết quả khi lịch đã hoàn thành
                // và bác sĩ đã tạo hồ sơ khám bệnh
                "completed".equalsIgnoreCase(appointment.getStatus())
                        && medicalRecordRepository.existsByAppointment_Id(
                        appointment.getId()
                )
        );
    }

    // ==========================================
    // 1. LẤY TẤT CẢ LỊCH HẸN CỦA BỆNH NHÂN
    // ==========================================

    @Transactional(readOnly = true)
    public List<PatientAppointmentResponse> getMyAppointments(
            String email
    ) {

        AppUser user = getPatient(email);

        return appointmentRepository
                .findAllByPatientUserId(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // ==========================================
    // 2. XEM CHI TIẾT LỊCH HẸN
    // ==========================================

    @Transactional(readOnly = true)
    public PatientAppointmentResponse getAppointmentDetail(
            String email,
            Integer appointmentId
    ) {

        AppUser user = getPatient(email);

        Appointment appointment = getOwnedAppointment(
                appointmentId,
                user.getId(),
                false
        );

        return toResponse(appointment);
    }
    @Transactional(readOnly = true)
    public PatientMedicalRecordResponse getMedicalRecord(
            String email,
            Integer appointmentId
    ) {
        AppUser user = getPatient(email);

        // Kiểm tra lịch hẹn thuộc tài khoản bệnh nhân
        Appointment appointment = getOwnedAppointment(
                appointmentId,
                user.getId(),
                false
        );

        // Chỉ cho phép xem khi đã hoàn thành
        if (!"completed".equalsIgnoreCase(appointment.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Chỉ được xem chẩn đoán khi lịch khám đã hoàn thành."
            );
        }

        // Lấy hồ sơ khám bệnh theo lịch hẹn
        MedicalRecord record = medicalRecordRepository
                .findByAppointment_Id(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bác sĩ chưa tạo hồ sơ khám bệnh."
                ));

        Information patient = appointment.getInformation();
        TimeSlot slot = appointment.getTimeSlot();

        return new PatientMedicalRecordResponse(
                appointment.getId(),
                record.getId(),
                appointment.getBookingCode(),
                patient.getName(),
                patient.getPhone(),
                slot.getSchedule().getDate(),
                slot.getStartTime(),
                slot.getEndTime(),
                appointment.getStatus(),
                record.getSymptoms(),
                record.getDiagnosis(),
                record.getPrescription(),
                record.getNote()
        );
    }

    // ==========================================
    // 3. HỦY LỊCH HẸN
    // ==========================================

    @Transactional
    public PatientAppointmentResponse cancelAppointment(
            String email,
            Integer appointmentId
    ) {

        AppUser user = getPatient(email);

        // Khóa lịch hẹn
        Appointment appointment = getOwnedAppointment(
                appointmentId,
                user.getId(),
                true
        );

        String status = appointment.getStatus()
                .toLowerCase(Locale.ROOT);

        if (!CANCELLABLE_STATUSES.contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch hẹn hiện tại không thể hủy."
            );
        }

        check24HourRule(appointment);

        // Khóa khung giờ cũ
        Integer oldSlotId =
                appointment.getTimeSlot().getId();

        TimeSlot oldSlot = timeSlotRepository
                .findByIdForUpdate(oldSlotId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy khung giờ."
                ));

        // Hủy lịch
        appointment.setStatus("cancelled");

        // Mở lại khung giờ
        oldSlot.setStatus("available");

        // Cập nhật trạng thái thanh toán
        List<Payment> payments =
                paymentRepository.findByAppointment_Id(
                        appointment.getId()
                );

        for (Payment payment : payments) {

            String paymentStatus = payment.getStatus()
                    .toLowerCase(Locale.ROOT);

            if ("pending".equals(paymentStatus)) {
                payment.setStatus("cancelled");
            } else if (
                    "paid".equals(paymentStatus)
                            || "success".equals(paymentStatus)
                            || "completed".equals(paymentStatus)
                            || "review_required".equals(paymentStatus)
            ) {
                // Đánh dấu cần xử lý hoàn tiền.
                // Chưa thực hiện chuyển tiền tự động.
                payment.setStatus("refund_pending");
            }
        }

        appointmentRepository.save(appointment);

        return toResponse(appointment);
    }

    // ==========================================
    // 4. LẤY KHUNG GIỜ CÓ THỂ ĐỔI
    // ==========================================

    @Transactional(readOnly = true)
    public List<PatientAvailableSlotResponse> getAvailableSlots(
            String email,
            Integer appointmentId
    ) {

        AppUser user = getPatient(email);

        Appointment appointment = getOwnedAppointment(
                appointmentId,
                user.getId(),
                false
        );

        String status = appointment.getStatus()
                .toLowerCase(Locale.ROOT);

        if (!RESCHEDULABLE_STATUSES.contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch hẹn này không thể đổi giờ."
            );
        }

        check24HourRule(appointment);

        Integer doctorId = appointment.getTimeSlot()
                .getSchedule()
                .getDoctor()
                .getId();

        LocalDate today = LocalDate.now(ZONE);

        LocalTime currentTime = LocalTime.now(ZONE);

        return timeSlotRepository.findAvailableSlotsForDoctor(
                        doctorId,
                        today,
                        currentTime
                )
                .stream()
                .map(slot -> new PatientAvailableSlotResponse(
                        slot.slotId(),
                        slot.appointmentDate(),
                        slot.startTime(),
                        slot.endTime()
                ))
                .toList();
    }

    // ==========================================
    // 5. ĐỔI KHUNG GIỜ KHÁM
    // ==========================================

    @Transactional
    public PatientAppointmentResponse rescheduleAppointment(
            String email,
            Integer appointmentId,
            Integer newSlotId
    ) {

        if (newSlotId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn khung giờ mới."
            );
        }

        AppUser user = getPatient(email);

        Appointment appointment = getOwnedAppointment(
                appointmentId,
                user.getId(),
                true
        );

        String status = appointment.getStatus()
                .toLowerCase(Locale.ROOT);

        if (!RESCHEDULABLE_STATUSES.contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch hẹn này không thể đổi giờ."
            );
        }

        check24HourRule(appointment);

        Integer oldSlotId =
                appointment.getTimeSlot().getId();

        if (oldSlotId.equals(newSlotId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Khung giờ mới phải khác khung giờ hiện tại."
            );
        }

        // Khóa khung giờ mới
        TimeSlot newSlot = timeSlotRepository
                .findByIdForUpdate(newSlotId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy khung giờ mới."
                ));

        if (!"available".equalsIgnoreCase(newSlot.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Khung giờ này vừa được người khác đặt."
            );
        }

        // Chỉ đổi trong lịch của cùng bác sĩ
        Integer oldDoctorId = appointment.getTimeSlot()
                .getSchedule()
                .getDoctor()
                .getId();

        Integer newDoctorId = newSlot.getSchedule()
                .getDoctor()
                .getId();

        if (!oldDoctorId.equals(newDoctorId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ được đổi sang khung giờ của cùng bác sĩ."
            );
        }

        // Kiểm tra thời gian mới trong tương lai
        LocalDateTime newAppointmentTime = LocalDateTime.of(
                newSlot.getSchedule().getDate(),
                newSlot.getStartTime()
        );

        if (!newAppointmentTime.isAfter(
                LocalDateTime.now(ZONE)
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không thể đổi sang khung giờ trong quá khứ."
            );
        }

        // Khóa khung giờ cũ
        TimeSlot oldSlot = timeSlotRepository
                .findByIdForUpdate(oldSlotId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy khung giờ hiện tại."
                ));

        // Giải phóng giờ cũ
        oldSlot.setStatus("available");

        // Giữ giờ mới
        newSlot.setStatus("booked");

        // Cập nhật lịch hẹn
        appointment.setTimeSlot(newSlot);

        appointmentRepository.save(appointment);

        return toResponse(appointment);
    }
}
