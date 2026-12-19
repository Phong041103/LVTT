package vn.edu.nguyendphong.backend.admin;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.admin.dto.AdminAppointmentResponse;
import vn.edu.nguyendphong.backend.admin.dto.AdminAvailableSlotResponse;
import vn.edu.nguyendphong.backend.admin.dto.AdminCreateAppointmentRequest;
import vn.edu.nguyendphong.backend.appointment.Appointment;
import vn.edu.nguyendphong.backend.appointment.AppointmentRepository;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.schedule.TimeSlotRepository;

import java.util.UUID;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Objects;

@Service
public class AdminAppointmentService {
    private final AppointmentRepository appointmentRepository;
    private final TimeSlotRepository timeSlotRepository;
    private final InformationRepository informationRepository;

    public AdminAppointmentService(
            AppointmentRepository appointmentRepository, TimeSlotRepository timeSlotRepository, InformationRepository informationRepository
    ) {
        this.appointmentRepository = appointmentRepository;
        this.timeSlotRepository = timeSlotRepository;
        this.informationRepository = informationRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminAppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAllForAdmin();
    }

    // Admin tạo lịch khám cho bệnh nhân
    @Transactional
    public void createAppointment(AdminCreateAppointmentRequest request) {

        if (request == null ||
                request.informationId() == null ||
                request.slotId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn bệnh nhân và khung giờ khám."
            );
        }

        // 1. Tìm hồ sơ bệnh nhân
        var information = informationRepository
                .findByIdAndUser_Role(
                        request.informationId(),
                        "PATIENT"
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy hồ sơ bệnh nhân."
                ));

        // 2. Khóa khung giờ để tránh đặt trùng
        var slot = timeSlotRepository
                .findByIdForUpdate(request.slotId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy khung giờ khám."
                ));

        // 3. Kiểm tra khung giờ còn trống
        if (!"available".equalsIgnoreCase(slot.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Khung giờ này đã có người đặt."
            );
        }

        // 4. Kiểm tra khung giờ chưa qua
        var schedule = slot.getSchedule();

        LocalDateTime appointmentTime = LocalDateTime.of(
                schedule.getDate(),
                slot.getStartTime()
        );

        LocalDateTime now = LocalDateTime.now(
                ZoneId.of("Asia/Ho_Chi_Minh")
        );

        if (!appointmentTime.isAfter(now)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không thể tạo lịch khám trong quá khứ."
            );
        }

        // 5. Tạo mã lịch khám
        String bookingCode = "LVTT-" +
                UUID.randomUUID().toString()
                        .replace("-", "")
                        .substring(0, 12)
                        .toUpperCase();

        // 6. Tạo lịch khám
        Appointment appointment = new Appointment(
                bookingCode,
                information,
                slot,
                request.reason() == null
                        ? null
                        : request.reason().trim()
        );

        appointmentRepository.save(appointment);

        // 7. Đánh dấu khung giờ đã được đặt
        slot.setStatus("booked");
    }

    // Admin hủy lịch khám
    @Transactional
    public void cancelAppointment(Integer appointmentId) {

        // 1. Khóa lịch hẹn
        var appointment = appointmentRepository
                .findByIdForUpdate(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch hẹn."
                ));

        // 2. Chỉ hủy lịch đang chờ hoặc đã xác nhận
        String status = appointment.getStatus();

        if (!"pending".equalsIgnoreCase(status)
                && !"confirmed".equalsIgnoreCase(status)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ có thể hủy lịch đang chờ xử lý hoặc đã xác nhận."
            );
        }

        // 3. Kiểm tra khung giờ hiện tại
        if (appointment.getTimeSlot() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch hẹn chưa có khung giờ."
            );
        }

        Integer slotId = appointment.getTimeSlot().getId();

        // 4. Khóa khung giờ
        var slot = timeSlotRepository
                .findByIdForUpdate(slotId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy khung giờ khám."
                ));

        // 5. Hủy lịch khám
        appointment.setStatus("cancelled");

        // 6. Giải phóng khung giờ
        slot.setStatus("available");
    }

    @Transactional
    public void rescheduleAppointment(
            Integer appointmentId,
            Integer newSlotId
    ) {
        if (newSlotId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn khung giờ mới"
            );
        }

        // 1. Khóa lịch hẹn để tránh hai thao tác cùng sửa một lịch
        var appointment = appointmentRepository
                .findByIdForUpdate(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch hẹn"
                ));

        // 2. Chỉ cho phép đổi lịch đang chờ hoặc đã xác nhận
        String currentStatus = appointment.getStatus();

        if (!"pending".equalsIgnoreCase(currentStatus)
                && !"confirmed".equalsIgnoreCase(currentStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ có thể đổi lịch đang chờ xử lý hoặc đã xác nhận"
            );
        }

        if (appointment.getTimeSlot() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch hẹn chưa có khung giờ"
            );
        }

        Integer oldSlotId = appointment.getTimeSlot().getId();

        if (Objects.equals(oldSlotId, newSlotId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Khung giờ mới phải khác khung giờ hiện tại"
            );
        }

        // 3. Khóa khung giờ mới
        var newSlot = timeSlotRepository
                .findByIdForUpdate(newSlotId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy khung giờ mới"
                ));

        // 4. Kiểm tra khung giờ mới còn trống
        if (!"available".equalsIgnoreCase(newSlot.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Khung giờ mới đã có người đặt"
            );
        }

        // 5. Khung giờ mới phải thuộc cùng bác sĩ
        var oldSchedule = appointment.getTimeSlot().getSchedule();
        var newSchedule = newSlot.getSchedule();

        Integer oldDoctorId = oldSchedule.getDoctor().getId();
        Integer newDoctorId = newSchedule.getDoctor().getId();

        if (!Objects.equals(oldDoctorId, newDoctorId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ được đổi sang khung giờ của cùng bác sĩ"
            );
        }

        // 6. Không cho phép chuyển sang khung giờ trong quá khứ
        LocalDateTime newAppointmentTime = LocalDateTime.of(
                newSchedule.getDate(),
                newSlot.getStartTime()
        );

        LocalDateTime now = LocalDateTime.now(
                ZoneId.of("Asia/Ho_Chi_Minh")
        );

        if (!newAppointmentTime.isAfter(now)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không thể chuyển lịch sang thời gian đã qua"
            );
        }

        // 7. Khóa khung giờ cũ
        var oldSlot = timeSlotRepository
                .findByIdForUpdate(oldSlotId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy khung giờ hiện tại"
                ));

        // 8. Giải phóng khung giờ cũ
        oldSlot.setStatus("available");

        // 9. Đặt khung giờ mới
        newSlot.setStatus("booked");

        // 10. Cập nhật lịch hẹn sang khung giờ mới
        appointment.setTimeSlot(newSlot);

        // Các thay đổi được lưu trong cùng transaction.
    }

    @Transactional(readOnly = true)
    public List<AdminAvailableSlotResponse> getAvailableSlots(
            Integer appointmentId
    ) {
        var appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch hẹn"
                ));

        String status = appointment.getStatus();

        if (!"pending".equalsIgnoreCase(status)
                && !"confirmed".equalsIgnoreCase(status)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch hẹn này không thể đổi giờ"
            );
        }

        if (appointment.getTimeSlot() == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lịch hẹn chưa có khung giờ"
            );
        }

        Integer doctorId = appointment.getTimeSlot()
                .getSchedule()
                .getDoctor()
                .getId();

        ZoneId zone = ZoneId.of("Asia/Ho_Chi_Minh");

        LocalDate today = LocalDate.now(zone);
        LocalTime currentTime = LocalTime.now(zone);

        return timeSlotRepository.findAvailableSlotsForDoctor(
                doctorId,
                today,
                currentTime
        );
    }
}
