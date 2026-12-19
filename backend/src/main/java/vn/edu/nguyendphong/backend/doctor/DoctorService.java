package vn.edu.nguyendphong.backend.doctor;


import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.admin.AdminScheduleService;
import vn.edu.nguyendphong.backend.admin.dto.UpdateScheduleRequest;
import vn.edu.nguyendphong.backend.admin.dto.WeeklyScheduleRequest;
import vn.edu.nguyendphong.backend.appointment.Appointment;
import vn.edu.nguyendphong.backend.appointment.AppointmentRepository;
import vn.edu.nguyendphong.backend.doctor.dto.*;
import vn.edu.nguyendphong.backend.medicalrecord.MedicalRecord;
import vn.edu.nguyendphong.backend.medicalrecord.MedicalRecordRepository;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.schedule.*;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.*;

@Service
public class DoctorService {
    private final DoctorRepository doctorRepository;
    private final InformationRepository informationRepository;
    private final ScheduleRepository scheduleRepository;
    private final TimeSlotRepository timeSlotRepository;
    private final AppointmentRepository appointmentRepository;
    private final AdminScheduleService adminScheduleService;
    private final PasswordEncoder passwordEncoder;
    private final MedicalRecordRepository medicalRecordRepository;

    public DoctorService(DoctorRepository doctorRepository, InformationRepository informationRepository, ScheduleRepository scheduleRepository, TimeSlotRepository timeSlotRepository, AppointmentRepository appointmentRepository, AdminScheduleService adminScheduleService, PasswordEncoder passwordEncoder, MedicalRecordRepository medicalRecordRepository) {
        this.doctorRepository = doctorRepository;
        this.informationRepository = informationRepository;
        this.scheduleRepository = scheduleRepository;
        this.timeSlotRepository = timeSlotRepository;
        this.appointmentRepository = appointmentRepository;
        this.adminScheduleService = adminScheduleService;
        this.passwordEncoder = passwordEncoder;
        this.medicalRecordRepository = medicalRecordRepository;
    }

    private Doctor getDoctor(String email) {
        return doctorRepository.findByUser_Email(email).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hồ sơ bác sĩ"));
    }

    // 1. Thông tin bác sĩ

    @Transactional(readOnly = true)
    public DoctorProfileResponse getProfile(String email) {

        Doctor doctor = getDoctor(email);

        Information information =
                informationRepository
                        .findFirstByUser_IdOrderByIdAsc(
                                doctor.getUser().getId()
                        )
                        .orElse(null);

        return new DoctorProfileResponse(
                doctor.getId(),
                doctor.getUser().getEmail(),

                information == null ? "" : information.getName(),

                information == null ? null : information.getDateOfBirth(),

                information == null ? null : information.getGender(),

                information == null ? null : information.getPhone(),

                information == null ? null : information.getAddress(),

                doctor.getSpecialty().getName(),
                doctor.getDegree(),
                doctor.getExperienceYears(),
                doctor.getFee(),

                // Ảnh lấy từ bảng information
                information == null ? null : information.getPhotoUrl()
        );
    }


    // 2. Bác sĩ cập nhật thông tin cá nhân
    @Transactional
    public DoctorProfileResponse updateProfile(String email, UpdateDoctorProfileRequest request) {

        Doctor doctor = getDoctor(email);

        if (request.dateOfBirth() != null && request.dateOfBirth().isAfter(LocalDate.now())) {

            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày sinh không được ở tương lai");
        }

        Information information =
                informationRepository
                        .findFirstByUser_IdOrderByIdAsc(
                                doctor.getUser().getId()
                        )
                        .orElseGet(() -> {
                            Information newInformation = new Information();
                            newInformation.setUser(doctor.getUser());
                            return newInformation;
                        });

        information.setName(request.name().trim());
        information.setDateOfBirth(request.dateOfBirth());

        information.setGender(request.gender() == null || request.gender().isBlank() ? null : request.gender().trim());

        information.setPhone(request.phone() == null || request.phone().isBlank() ? null : request.phone().trim());

        information.setAddress(request.address() == null || request.address().isBlank() ? null : request.address().trim());

        informationRepository.save(information);

        return new DoctorProfileResponse(
                doctor.getId(),
                doctor.getUser().getEmail(),
                information.getName(),
                information.getDateOfBirth(),
                information.getGender(),
                information.getPhone(),
                information.getAddress(),
                doctor.getSpecialty().getName(),
                doctor.getDegree(),
                doctor.getExperienceYears(),
                doctor.getFee(),

                information.getPhotoUrl()
        );
    }

    // 3. Bác sĩ đổi mật khẩu
    @Transactional
    public void changePassword(String email, ChangeDoctorPasswordRequest request) {

        Doctor doctor = getDoctor(email);

        var user = doctor.getUser();

        // Kiểm tra mật khẩu hiện tại
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không chính xác");
        }

        // Kiểm tra mật khẩu xác nhận
        if (!request.newPassword().equals(request.confirmNewPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu xác nhận không khớp");
        }

        // Không cho phép dùng lại mật khẩu cũ
        if (passwordEncoder.matches(request.newPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu mới phải khác mật khẩu hiện tại");
        }

        // Mã hóa mật khẩu mới
        user.setPassword(passwordEncoder.encode(request.newPassword()));
    }

    // 2. Lấy lịch làm việc của bác sĩ đang đăng nhập
    @Transactional(readOnly = true)
    public List<ScheduleResponse> getSchedules(String email) {

        return scheduleRepository.findByDoctor_User_EmailOrderByDateAsc(email).stream().map(schedule -> new ScheduleResponse(schedule.getId(), schedule.getDate(), schedule.getShift().name())).toList();
    }

    // 3. Tạo lịch làm việc
    @Transactional
    public ScheduleResponse createSchedule(String email, CreateScheduleRequest request) {
        Doctor doctor = getDoctor(email);

        if (request.date().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể tạo lịch trong quá khứ");
        }

        Shift shift;

        try {
            shift = Shift.valueOf(request.shift().trim().toLowerCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ca làm việc phải là morning hoặc afternoon");
        }

        boolean exists = scheduleRepository.existsByDoctor_IdAndDateAndShift(doctor.getId(), request.date(), shift);

        if (exists) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Bác sĩ đã có lịch trong ca này");
        }

        Schedule schedule = new Schedule(doctor, request.date(), shift);

        schedule = scheduleRepository.save(schedule);

        return new ScheduleResponse(schedule.getId(), schedule.getDate(), schedule.getShift().name());
    }

    // Bác sĩ đăng ký lịch làm việc hằng tuần
    @Transactional
    public List<ScheduleResponse> createWeeklySchedules(String email, DoctorWeeklyScheduleRequest request) {
        // Xác định bác sĩ từ tài khoản đang đăng nhập
        Doctor doctor = getDoctor(email);

        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập thông tin đăng ký lịch.");
        }

        // Chuyển quy tắc lịch của bác sĩ sang DTO dùng chung bên Admin
        List<WeeklyScheduleRequest.WeeklyShiftRule> rules = null;

        if (request.weeklyRules() != null) {
            rules = request.weeklyRules().stream().map(rule -> {
                if (rule == null) {
                    return null;
                }

                return new WeeklyScheduleRequest.WeeklyShiftRule(rule.dayOfWeek(), rule.shift(), rule.startTime(), rule.endTime());
            }).toList();
        }

        // Backend tự lấy doctorId, không nhận doctorId từ bác sĩ
        WeeklyScheduleRequest adminRequest = new WeeklyScheduleRequest(doctor.getId(), request.startDate(), request.endDate(), rules);

        // Gọi lại chức năng tạo lịch tuần bên Admin
        return adminScheduleService.createWeeklySchedules(adminRequest).stream().map(schedule -> new ScheduleResponse(schedule.id(), schedule.date(), schedule.shift())).toList();
    }

    // Kiểm tra lịch có thuộc bác sĩ đang đăng nhập
    private Schedule getOwnedSchedule(Integer scheduleId, String email) {
        Schedule schedule = scheduleRepository.findById(scheduleId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy lịch làm việc"));

        if (!schedule.getDoctor().getUser().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền sửa lịch này");
        }

        return schedule;
    }

    // 4. Lấy các khung giờ của lịch
    @Transactional(readOnly = true)
    public List<TimeSlotResponse> getSlots(Integer scheduleId, String email) {
        getOwnedSchedule(scheduleId, email);

        return timeSlotRepository.findBySchedule_IdOrderByStartTimeAsc(scheduleId).stream().map(slot -> new TimeSlotResponse(slot.getId(), slot.getStartTime(), slot.getEndTime(), slot.getStatus())).toList();
    }

    // 5. Tạo khung giờ khám
    @Transactional
    public TimeSlotResponse createSlot(Integer scheduleId, String email, CreateTimeSlotRequest request) {
        Schedule schedule = getOwnedSchedule(scheduleId, email);

        if (!request.end().isAfter(request.start())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu");
        }

        boolean overlap = timeSlotRepository.existsBySchedule_IdAndStartTimeLessThanAndEndTimeGreaterThan(scheduleId, request.end(), request.start());

        if (overlap) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Khung giờ bị trùng hoặc chồng lấn");
        }

        TimeSlot slot = new TimeSlot(schedule, request.start(), request.end());

        slot = timeSlotRepository.save(slot);

        return new TimeSlotResponse(slot.getId(), slot.getStartTime(), slot.getEndTime(), slot.getStatus());
    }


// ==========================================
// KHÓA NHIỀU KHUNG GIỜ
// ==========================================

    @Transactional
    public void blockSlots(String email, List<Integer> slotIds) {

        Doctor doctor = getDoctor(email);

        if (slotIds == null || slotIds.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn ít nhất một khung giờ."
            );
        }

        Set<Integer> uniqueIds = new HashSet<>(slotIds);

        if (uniqueIds.size() != slotIds.size()
                || uniqueIds.contains(null)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Danh sách khung giờ không hợp lệ."
            );
        }

        List<TimeSlot> slots = new ArrayList<>();

        // Kiểm tra tất cả khung giờ trước khi cập nhật
        for (Integer id : uniqueIds) {

            TimeSlot slot = timeSlotRepository.findByIdForUpdate(id)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Không tìm thấy khung giờ ID: " + id
                    ));

            // Chỉ được thao tác trên lịch của bác sĩ đang đăng nhập
            if (!doctor.getId().equals(
                    slot.getSchedule().getDoctor().getId()
            )) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Bạn không có quyền khóa khung giờ này."
                );
            }

            if (!"available".equalsIgnoreCase(slot.getStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Khung giờ " + id
                                + " không còn trống hoặc đã bị khóa."
                );
            }

            // Không khóa khung giờ đã có lịch hẹn
            if (!appointmentRepository
                    .findByTimeSlot_Id(id).isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Khung giờ " + id
                                + " đã có lịch hẹn, không thể khóa."
                );
            }

            slots.add(slot);
        }

        // Cập nhật sau khi tất cả khung giờ hợp lệ
        for (TimeSlot slot : slots) {
            slot.setStatus("unavailable");
        }

        timeSlotRepository.saveAll(slots);
    }


// MỞ KHÓA NHIỀU KHUNG GIỜ

    @Transactional
    public void unblockSlots(String email, List<Integer> slotIds) {

        Doctor doctor = getDoctor(email);

        if (slotIds == null || slotIds.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn ít nhất một khung giờ."
            );
        }

        Set<Integer> uniqueIds = new HashSet<>(slotIds);

        if (uniqueIds.size() != slotIds.size()
                || uniqueIds.contains(null)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Danh sách khung giờ không hợp lệ."
            );
        }

        List<TimeSlot> slots = new ArrayList<>();

        // Kiểm tra toàn bộ khung giờ
        for (Integer id : uniqueIds) {

            TimeSlot slot = timeSlotRepository.findByIdForUpdate(id)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Không tìm thấy khung giờ ID: " + id
                    ));

            // Chỉ được mở khóa lịch của chính mình
            if (!doctor.getId().equals(
                    slot.getSchedule().getDoctor().getId()
            )) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Bạn không có quyền mở khóa khung giờ này."
                );
            }

            if (!"unavailable".equalsIgnoreCase(slot.getStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Khung giờ " + id
                                + " không ở trạng thái đã khóa."
                );
            }

            slots.add(slot);
        }

        // Chuyển trạng thái về còn trống
        for (TimeSlot slot : slots) {
            slot.setStatus("available");
        }

        timeSlotRepository.saveAll(slots);
    }

    // 6. Xem lịch hẹn của bác sĩ đang đăng nhập
    @Transactional(readOnly = true)
    public List<DoctorAppointmentResponse> getAppointments(String email) {
        getDoctor(email);

        List<Appointment> appointments = appointmentRepository.findAllByDoctorEmail(email);

        return appointments.stream().map(appointment -> {

            Information patient = appointment.getInformation();

            TimeSlot slot = appointment.getTimeSlot();

            return new DoctorAppointmentResponse(appointment.getId(), appointment.getBookingCode(), patient.getName(), patient.getPhone(), slot.getSchedule().getDate(), slot.getStartTime(), slot.getEndTime(), appointment.getReason(), appointment.getStatus());
        }).toList();
    }

    // Bác sĩ sửa lịch làm việc của chính mình
    @Transactional
    public ScheduleResponse updateSchedule(Integer scheduleId, String email, UpdateScheduleRequest request) {
        // Kiểm tra lịch có thuộc bác sĩ đang đăng nhập không
        getOwnedSchedule(scheduleId, email);

        // Sử dụng lại nghiệp vụ sửa lịch của Admin
        var updated = adminScheduleService.updateSchedule(scheduleId, request);

        return new ScheduleResponse(updated.id(), updated.date(), updated.shift());
    }

    // Bác sĩ xóa lịch làm việc của chính mình
    @Transactional
    public void deleteSchedule(Integer scheduleId, String email) {
        // Kiểm tra quyền sở hữu lịch
        getOwnedSchedule(scheduleId, email);

        // Dùng lại chức năng xóa lịch bên Admin
        adminScheduleService.deleteSchedule(scheduleId);
    }


    // 7. Bác sĩ cập nhật trạng thái lịch khám
    @Transactional
    public DoctorAppointmentResponse updateAppointmentStatus(
            Integer appointmentId,
            String email,
            String requestedStatus
    ) {
        if (requestedStatus == null || requestedStatus.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn trạng thái lịch khám"
            );
        }

        String newStatus = requestedStatus.trim().toLowerCase(Locale.ROOT);

        // Lấy lịch hẹn và khóa bản ghi khi cập nhật
        Appointment appointment = appointmentRepository
                .findByIdForUpdate(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch khám"
                ));

        // Kiểm tra lịch có thuộc bác sĩ đang đăng nhập không
        String doctorEmail = appointment.getTimeSlot()
                .getSchedule()
                .getDoctor()
                .getUser()
                .getEmail();

        if (!doctorEmail.equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền xử lý lịch khám này"
            );
        }

        String currentStatus = appointment.getStatus()
                .toLowerCase(Locale.ROOT);

        // Chỉ cho phép các trạng thái chuyển tiếp hợp lệ
        boolean validTransition =
                (currentStatus.equals("pending")
                        && (newStatus.equals("confirmed")
                        || newStatus.equals("rejected")))
                        || (currentStatus.equals("confirmed")
                        && newStatus.equals("completed"));

        if (!validTransition) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể chuyển từ trạng thái "
                            + currentStatus + " sang " + newStatus
            );
        }

        // Cập nhật trạng thái lịch hẹn
        appointment.setStatus(newStatus);

        // Nếu từ chối thì mở lại khung giờ
        if (newStatus.equals("rejected")) {
            appointment.getTimeSlot().setStatus("available");
        }

        Appointment saved = appointmentRepository.save(appointment);

        TimeSlot slot = saved.getTimeSlot();
        Information patient = saved.getInformation();

        return new DoctorAppointmentResponse(
                saved.getId(),
                saved.getBookingCode(),
                patient.getName(),
                patient.getPhone(),
                slot.getSchedule().getDate(),
                slot.getStartTime(),
                slot.getEndTime(),
                saved.getReason(),
                saved.getStatus()
        );
    }

    // Danh sách hồ sơ khám bệnh của bác sĩ đang đăng nhập
    @Transactional(readOnly = true)
    public List<DoctorMedicalRecordResponse> getMedicalRecords(String email) {
        getDoctor(email);

        List<Appointment> appointments =
                appointmentRepository.findAllByDoctorEmail(email);

        return appointments.stream()
                .map(appointment -> {
                    MedicalRecord record = medicalRecordRepository
                            .findByAppointment_Id(appointment.getId())
                            .orElse(null);

                    var slot = appointment.getTimeSlot();

                    return new DoctorMedicalRecordResponse(
                            appointment.getId(),
                            record == null ? null : record.getId(),
                            appointment.getBookingCode(),
                            appointment.getInformation().getName(),
                            appointment.getInformation().getPhone(),
                            slot.getSchedule().getDate(),
                            slot.getStartTime(),
                            slot.getEndTime(),
                            appointment.getStatus(),
                            record == null ? "" : record.getSymptoms(),
                            record == null ? "" : record.getDiagnosis(),
                            record == null ? "" : record.getPrescription(),
                            record == null ? "" : record.getNote()
                    );
                })
                .toList();
    }


    // Bác sĩ tạo hoặc cập nhật hồ sơ khám bệnh
    @Transactional
    public DoctorMedicalRecordResponse saveMedicalRecord(
            Integer appointmentId,
            String email,
            DoctorMedicalRecordRequest request
    ) {
        if (request == null ||
                request.diagnosis() == null ||
                request.diagnosis().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập chẩn đoán"
            );
        }

        Appointment appointment = appointmentRepository
                .findByIdForUpdate(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch hẹn"
                ));

        String doctorEmail = appointment.getTimeSlot()
                .getSchedule()
                .getDoctor()
                .getUser()
                .getEmail();

        if (!doctorEmail.equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Bạn không có quyền cập nhật hồ sơ khám này"
            );
        }

        String status = appointment.getStatus()
                .toLowerCase(Locale.ROOT);

        if (!status.equals("confirmed") && !status.equals("completed")) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ được ghi hồ sơ cho lịch đã xác nhận hoặc đã khám"
            );
        }

        MedicalRecord record = medicalRecordRepository
                .findByAppointment_Id(appointmentId)
                .orElseGet(() -> new MedicalRecord());

        record.setAppointment(appointment);
        record.setSymptoms(request.symptoms());
        record.setDiagnosis(request.diagnosis().trim());
        record.setPrescription(request.prescription());
        record.setNote(request.note());

        record = medicalRecordRepository.save(record);

        var slot = appointment.getTimeSlot();

        return new DoctorMedicalRecordResponse(
                appointment.getId(),
                record.getId(),
                appointment.getBookingCode(),
                appointment.getInformation().getName(),
                appointment.getInformation().getPhone(),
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
}
