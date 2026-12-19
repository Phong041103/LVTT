package vn.edu.nguyendphong.backend.admin;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.admin.dto.AdminScheduleResponse;
import vn.edu.nguyendphong.backend.admin.dto.CreateScheduleRequest;
import vn.edu.nguyendphong.backend.admin.dto.UpdateScheduleRequest;
import vn.edu.nguyendphong.backend.admin.dto.WeeklyScheduleRequest;
import vn.edu.nguyendphong.backend.appointment.AppointmentRepository;
import vn.edu.nguyendphong.backend.doctor.Doctor;
import vn.edu.nguyendphong.backend.doctor.DoctorRepository;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.schedule.*;

import java.time.*;
import java.util.*;

@Service
public class AdminScheduleService {
    private final ScheduleRepository scheduleRepository;
    private final TimeSlotRepository timeSlotRepository;
    private final DoctorRepository doctorRepository;
    private final InformationRepository informationRepository;
    private static final int SLOT_DURATION_MINUTES = 30;
    private final AppointmentRepository appointmentRepository;

    public AdminScheduleService(ScheduleRepository scheduleRepository, TimeSlotRepository timeSlotRepository, DoctorRepository doctorRepository, InformationRepository informationRepository, AppointmentRepository appointmentRepository) {
        this.scheduleRepository = scheduleRepository;
        this.timeSlotRepository = timeSlotRepository;
        this.doctorRepository = doctorRepository;
        this.informationRepository = informationRepository;
        this.appointmentRepository = appointmentRepository;
    }

    // Lấy tất cả lịch làm việc
    @Transactional(readOnly = true)
    public List<AdminScheduleResponse> getAllSchedules() {

        List<Schedule> schedules = scheduleRepository.findAllByOrderByDateDesc();

        List<AdminScheduleResponse> result = new ArrayList<>();

        for (Schedule schedule : schedules) {

            Doctor doctor = schedule.getDoctor();

            String doctorName = doctor.getUser().getEmail();

            List<Information> profiles = informationRepository.findAllByUser_Id(doctor.getUser().getId());

            if (!profiles.isEmpty()) {
                doctorName = profiles.get(0).getName();
            }

            List<AdminScheduleResponse.TimeSlotResponse> slots = timeSlotRepository.findAllBySchedule_IdOrderByStartTimeAsc(schedule.getId()).stream().map(slot -> new AdminScheduleResponse.TimeSlotResponse(slot.getId(), slot.getStartTime(), slot.getEndTime(), slot.getStatus())).toList();

            result.add(new AdminScheduleResponse(schedule.getId(), doctor.getId(), doctorName, doctor.getSpecialty().getName(), schedule.getDate(), schedule.getShift().name(), slots));
        }

        return result;
    }

    // Tạo lịch làm việc và các khung giờ
    @Transactional
    public AdminScheduleResponse createSchedule(CreateScheduleRequest request) {

        if (request.doctorId() == null || request.date() == null || request.shift() == null || request.slots() == null || request.slots().isEmpty()) {

            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập đầy đủ thông tin lịch làm việc.");
        }

        if (request.date().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể tạo lịch làm việc trong quá khứ.");
        }

        Doctor doctor = doctorRepository.findById(request.doctorId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bác sĩ."));

        Shift shift;

        try {
            shift = Shift.valueOf(request.shift().trim().toLowerCase());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ca làm việc không hợp lệ.");
        }

        boolean existed = scheduleRepository.existsByDoctor_IdAndDateAndShift(doctor.getId(), request.date(), shift);

        if (existed) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Bác sĩ đã có lịch làm việc trong ngày và ca này.");
        }

        // Kiểm tra khung giờ
        var sortedSlots = request.slots().stream().sorted(Comparator.comparing(CreateScheduleRequest.TimeSlotRequest::startTime)).toList();

        LocalTime previousEnd = null;

        for (var slot : sortedSlots) {

            if (slot.startTime() == null || slot.endTime() == null || !slot.endTime().isAfter(slot.startTime())) {

                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu.");
            }

            if (previousEnd != null && slot.startTime().isBefore(previousEnd)) {

                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Các khung giờ không được chồng lấn.");
            }

            previousEnd = slot.endTime();
        }

        Schedule schedule = new Schedule();
        schedule.setDoctor(doctor);
        schedule.setDate(request.date());
        schedule.setShift(shift);

        Schedule savedSchedule = scheduleRepository.save(schedule);

        for (var item : sortedSlots) {

            TimeSlot timeSlot = new TimeSlot();

            timeSlot.setSchedule(savedSchedule);
            timeSlot.setStartTime(item.startTime());
            timeSlot.setEndTime(item.endTime());
            timeSlot.setStatus("available");

            timeSlotRepository.save(timeSlot);
        }

        return getAllSchedules().stream().filter(item -> item.id().equals(savedSchedule.getId())).findFirst().orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể tải lịch vừa tạo."));
    }

    // Đăng ký lịch làm việc cố định hằng tuần
    @Transactional
    public List<AdminScheduleResponse> createWeeklySchedules(WeeklyScheduleRequest request) {
        ZoneId zone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDate today = LocalDate.now(zone);
        LocalTime now = LocalTime.now(zone);

        // 1. Kiểm tra dữ liệu đầu vào
        if (request == null || request.doctorId() == null || request.startDate() == null || request.endDate() == null || request.weeklyRules() == null || request.weeklyRules().isEmpty()) {

            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập đầy đủ thông tin đăng ký lịch tuần.");
        }

        if (request.startDate().isBefore(today)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày bắt đầu không được nằm trong quá khứ.");
        }

        if (request.endDate().isBefore(request.startDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.");
        }

        // 2. Kiểm tra bác sĩ
        Doctor doctor = doctorRepository.findById(request.doctorId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bác sĩ."));

        // 3. Kiểm tra từng quy tắc làm việc trong tuần
        Set<String> ruleKeys = new HashSet<>();

        List<WeeklyScheduleRequest.WeeklyShiftRule> rules = request.weeklyRules();

        for (var rule : rules) {

            if (rule == null || rule.dayOfWeek() == null || rule.shift() == null || rule.startTime() == null || rule.endTime() == null) {

                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thông tin ngày làm việc hoặc ca làm việc không đầy đủ.");
            }

            if (!rule.endTime().isAfter(rule.startTime())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu.");
            }
            // Kiểm tra giờ làm việc theo ca
            if (rule.shift() == Shift.morning) {

                if (rule.startTime().isBefore(LocalTime.of(8, 0))
                        || rule.endTime().isAfter(LocalTime.of(12, 0))) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Ca sáng chỉ được đăng ký trong khoảng 08:00 - 12:00."
                    );
                }

            } else if (rule.shift() == Shift.afternoon) {

                if (rule.startTime().isBefore(LocalTime.of(13, 0))
                        || rule.endTime().isAfter(LocalTime.of(17, 0))) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Ca chiều chỉ được đăng ký trong khoảng 13:00 - 17:00."
                    );
                }
            }

            long totalMinutes = Duration.between(rule.startTime(), rule.endTime()).toMinutes();

            if (totalMinutes % SLOT_DURATION_MINUTES != 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thời gian ca làm việc phải chia hết cho 30 phút.");
            }

            String key = rule.dayOfWeek().name() + "_" + rule.shift().name();

            if (!ruleKeys.add(key)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Một thứ trong tuần không được đăng ký trùng ca.");
            }
        }

        // 4. Kiểm tra các quy tắc trong cùng một thứ không chồng giờ
        for (int i = 0; i < rules.size(); i++) {
            for (int j = i + 1; j < rules.size(); j++) {

                var first = rules.get(i);
                var second = rules.get(j);

                if (first.dayOfWeek() == second.dayOfWeek()) {

                    boolean overlap = first.startTime().isBefore(second.endTime()) && second.startTime().isBefore(first.endTime());

                    if (overlap) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Các ca làm việc trong cùng một thứ không được chồng giờ.");
                    }
                }
            }
        }

        // 5. Tạo kế hoạch lịch làm việc, chưa lưu database
        List<SchedulePlan> plans = new ArrayList<>();

        for (LocalDate date = request.startDate(); !date.isAfter(request.endDate()); date = date.plusDays(1)) {

            DayOfWeek currentDay = date.getDayOfWeek();

            for (var rule : rules) {

                if (rule.dayOfWeek() != currentDay) {
                    continue;
                }

                // Nếu toàn bộ khung giờ trong ngày đã qua thì bỏ qua ngày đó
                List<SlotTime> slotTimes = new ArrayList<>();

                LocalTime cursor = rule.startTime();

                while (cursor.plusMinutes(SLOT_DURATION_MINUTES).compareTo(rule.endTime()) <= 0) {

                    LocalTime slotEnd = cursor.plusMinutes(SLOT_DURATION_MINUTES);

                    // Không tạo khung giờ đã qua trong ngày hiện tại
                    if (!date.equals(today) || cursor.isAfter(now)) {
                        slotTimes.add(new SlotTime(cursor, slotEnd));
                    }

                    cursor = slotEnd;
                }

                if (slotTimes.isEmpty()) {
                    continue;
                }

                // Kiểm tra bác sĩ đã có lịch cùng ngày và ca chưa
                boolean existed = scheduleRepository.existsByDoctor_IdAndDateAndShift(doctor.getId(), date, rule.shift());

                if (existed) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Bác sĩ đã có lịch vào ngày " + date + " và ca " + rule.shift().name());
                }

                Schedule schedule = new Schedule();
                schedule.setDoctor(doctor);
                schedule.setDate(date);
                schedule.setShift(rule.shift());

                plans.add(new SchedulePlan(schedule, slotTimes));
            }
        }

        if (plans.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không có ngày làm việc hoặc khung giờ tương lai phù hợp để tạo.");
        }

        // 6. Lưu tất cả lịch làm việc
        List<Schedule> schedulesToSave = plans.stream().map(SchedulePlan::schedule).toList();

        List<Schedule> savedSchedules = scheduleRepository.saveAll(schedulesToSave);

        // 7. Sinh tất cả khung giờ
        List<TimeSlot> slotsToSave = new ArrayList<>();

        for (SchedulePlan plan : plans) {

            for (SlotTime slotTime : plan.slots()) {

                TimeSlot timeSlot = new TimeSlot();

                timeSlot.setSchedule(plan.schedule());
                timeSlot.setStartTime(slotTime.startTime());
                timeSlot.setEndTime(slotTime.endTime());
                timeSlot.setStatus("available");

                slotsToSave.add(timeSlot);
            }
        }

        timeSlotRepository.saveAll(slotsToSave);

        // 8. Trả về danh sách lịch vừa tạo
        Set<Integer> createdIds = savedSchedules.stream().map(Schedule::getId).collect(java.util.stream.Collectors.toSet());

        return getAllSchedules().stream().filter(item -> createdIds.contains(item.id())).toList();
    }

    // Sửa lịch làm việc của một ngày cụ thể
    @Transactional
    public AdminScheduleResponse updateSchedule(
            Integer scheduleId,
            UpdateScheduleRequest request
    ) {
        ZoneId zone = ZoneId.of("Asia/Ho_Chi_Minh");
        LocalDate today = LocalDate.now(zone);
        LocalTime now = LocalTime.now(zone);

        // 1. Kiểm tra dữ liệu
        if (request == null
                || request.shift() == null
                || request.startTime() == null
                || request.endTime() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập đầy đủ thông tin lịch làm việc."
            );
        }

        if (!request.endTime().isAfter(request.startTime())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Giờ kết thúc phải sau giờ bắt đầu."
            );
        }

        long totalMinutes = Duration.between(
                request.startTime(),
                request.endTime()
        ).toMinutes();

        if (totalMinutes % SLOT_DURATION_MINUTES != 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Thời gian làm việc phải chia hết cho 30 phút."
            );
        }

        // 2. Tìm lịch cần sửa
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch làm việc."
                ));

        if (schedule.getDate().isBefore(today)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không thể sửa lịch làm việc trong quá khứ."
            );
        }

        // 3. Kiểm tra trùng ca nếu Admin đổi ca
        if (schedule.getShift() != request.shift()) {
            boolean existed =
                    scheduleRepository.existsByDoctor_IdAndDateAndShift(
                            schedule.getDoctor().getId(),
                            schedule.getDate(),
                            request.shift()
                    );

            if (existed) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Bác sĩ đã có lịch làm việc ở ca này trong ngày."
                );
            }
        }

        // 4. Lấy các khung giờ hiện tại
        List<TimeSlot> oldSlots =
                timeSlotRepository.findBySchedule_Id(scheduleId);

        // 5. Không cho sửa nếu khung giờ đã được đặt
        // hoặc đã từng được lịch hẹn tham chiếu
        for (TimeSlot slot : oldSlots) {

            if (!"available".equalsIgnoreCase(slot.getStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Không thể sửa vì lịch có khung giờ đã được đặt hoặc khóa."
                );
            }

            boolean hasAppointment =
                    !appointmentRepository.findByTimeSlot_Id(slot.getId()).isEmpty();

            if (hasAppointment) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Không thể sửa vì khung giờ đã được lịch hẹn tham chiếu."
                );
            }
        }

        // 6. Tạo các khung giờ mới, cố định 30 phút
        List<SlotTime> newSlotTimes = new ArrayList<>();

        LocalTime cursor = request.startTime();

        while (cursor.plusMinutes(SLOT_DURATION_MINUTES)
                .compareTo(request.endTime()) <= 0) {

            LocalTime slotEnd = cursor.plusMinutes(
                    SLOT_DURATION_MINUTES
            );

            // Nếu sửa lịch trong hôm nay, chỉ tạo slot chưa qua
            if (!schedule.getDate().equals(today) || cursor.isAfter(now)) {
                newSlotTimes.add(new SlotTime(cursor, slotEnd));
            }

            cursor = slotEnd;
        }

        if (newSlotTimes.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không còn khung giờ tương lai để tạo trong ngày này."
            );
        }

        // 7. Xóa slot cũ và flush trước khi tạo slot mới
        timeSlotRepository.deleteAll(oldSlots);
        timeSlotRepository.flush();

        // 8. Cập nhật ca làm việc
        schedule.setShift(request.shift());
        scheduleRepository.save(schedule);

        // 9. Tạo lại các slot mới
        List<TimeSlot> newSlots = new ArrayList<>();

        for (SlotTime item : newSlotTimes) {
            TimeSlot slot = new TimeSlot();

            slot.setSchedule(schedule);
            slot.setStartTime(item.startTime());
            slot.setEndTime(item.endTime());
            slot.setStatus("available");

            newSlots.add(slot);
        }

        timeSlotRepository.saveAll(newSlots);

        // 10. Trả về lịch đã cập nhật
        return getAllSchedules()
                .stream()
                .filter(item -> item.id().equals(scheduleId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Không thể tải lịch vừa cập nhật."
                ));
    }

    @Transactional
    public void deleteSchedule(Integer scheduleId) {

        // Tìm lịch làm việc
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy lịch làm việc."
                ));

        // Lấy tất cả khung giờ thuộc lịch
        List<TimeSlot> slots =
                timeSlotRepository.findBySchedule_Id(scheduleId);

        // Kiểm tra trước khi xóa
        for (TimeSlot slot : slots) {

            // Không xóa nếu khung giờ không còn ở trạng thái available
            if (!"available".equalsIgnoreCase(slot.getStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Không thể xóa lịch vì có khung giờ đã được sử dụng."
                );
            }

            // Không xóa nếu khung giờ đã được tham chiếu trong lịch hẹn
            if (!appointmentRepository.findByTimeSlot_Id(slot.getId()).isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Không thể xóa lịch vì đã có lịch hẹn liên quan."
                );
            }
        }

        // Xóa các khung giờ trước
        timeSlotRepository.deleteAll(slots);
        timeSlotRepository.flush();

        // Sau đó xóa lịch làm việc
        scheduleRepository.delete(schedule);
    }

    // Lưu thông tin một khung giờ được sinh tự động
    private record SlotTime(LocalTime startTime, LocalTime endTime) {
    }

    // Lưu một ngày làm việc và danh sách khung giờ của ngày đó
    private record SchedulePlan(Schedule schedule, List<SlotTime> slots) {
    }

    // Khóa nhiều khung giờ
    @Transactional
    public void blockSlots(List<Integer> slotIds) {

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

        // Kiểm tra toàn bộ trước khi cập nhật
        for (Integer id : uniqueIds) {

            TimeSlot slot = timeSlotRepository.findByIdForUpdate(id)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Không tìm thấy khung giờ ID: " + id
                    ));

            if (!"available".equalsIgnoreCase(slot.getStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Khung giờ " + id
                                + " không còn trống hoặc đã bị khóa."
                );
            }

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

        // Chỉ cập nhật sau khi tất cả đều hợp lệ
        for (TimeSlot slot : slots) {
            slot.setStatus("unavailable");
        }

        timeSlotRepository.saveAll(slots);
    }


    // Mở khóa nhiều khung giờ
    @Transactional
    public void unblockSlots(List<Integer> slotIds) {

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

        for (Integer id : uniqueIds) {

            TimeSlot slot = timeSlotRepository.findByIdForUpdate(id)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Không tìm thấy khung giờ ID: " + id
                    ));

            if (!"unavailable".equalsIgnoreCase(slot.getStatus())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Khung giờ " + id + " không ở trạng thái đã khóa."
                );
            }

            slots.add(slot);
        }

        for (TimeSlot slot : slots) {
            slot.setStatus("available");
        }

        timeSlotRepository.saveAll(slots);
    }

}
