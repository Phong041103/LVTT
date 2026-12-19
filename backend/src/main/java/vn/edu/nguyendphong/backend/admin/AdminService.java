package vn.edu.nguyendphong.backend.admin;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.admin.dto.CreateDoctorRequest;
import vn.edu.nguyendphong.backend.admin.dto.DoctorResponse;
import vn.edu.nguyendphong.backend.admin.dto.SpecialtyRequest;
import vn.edu.nguyendphong.backend.appointment.AppointmentRepository;
import vn.edu.nguyendphong.backend.doctor.Doctor;
import vn.edu.nguyendphong.backend.doctor.DoctorRepository;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.review.ReviewRepository;
import vn.edu.nguyendphong.backend.schedule.ScheduleRepository;
import vn.edu.nguyendphong.backend.specialty.Specialty;
import vn.edu.nguyendphong.backend.specialty.SpecialtyRepository;
import vn.edu.nguyendphong.backend.storage.DoctorPhotoStorageService;
import vn.edu.nguyendphong.backend.user.AppUser;
import vn.edu.nguyendphong.backend.user.UserRepository;
import vn.edu.nguyendphong.backend.admin.dto.UpdateDoctorRequest;

import java.util.List;
import java.util.Locale;

@Service
public class AdminService {
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final InformationRepository informationRepository;
    private final SpecialtyRepository specialtyRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppointmentRepository appointmentRepository;
    private final ScheduleRepository scheduleRepository;
    private final ReviewRepository reviewRepository;
    private final DoctorPhotoStorageService photoStorageService;

    public AdminService(
            UserRepository userRepository,
            DoctorRepository doctorRepository,
            InformationRepository informationRepository,
            SpecialtyRepository specialtyRepository,
            PasswordEncoder passwordEncoder, AppointmentRepository appointmentRepository, ScheduleRepository scheduleRepository, ReviewRepository reviewRepository, DoctorPhotoStorageService photoStorageService
    ) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.informationRepository = informationRepository;
        this.specialtyRepository = specialtyRepository;
        this.passwordEncoder = passwordEncoder;
        this.appointmentRepository = appointmentRepository;
        this.scheduleRepository = scheduleRepository;
        this.reviewRepository = reviewRepository;
        this.photoStorageService = photoStorageService;
    }

    // ==========================================
    // 1. TẠO TÀI KHOẢN BÁC SĨ
    // ==========================================

    @Transactional
    public DoctorResponse createDoctor(
            CreateDoctorRequest request
    ) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        // Kiểm tra email đã tồn tại
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email đã được sử dụng"
            );
        }

        // Tìm chuyên khoa
        Specialty specialty = null;

        if (request.specialtyId() != null) {
            specialty = specialtyRepository
                    .findById(request.specialtyId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Không tìm thấy chuyên khoa"
                            )
                    );
        }

        // Tạo tài khoản
        AppUser user = new AppUser();

        user.setEmail(email);

        // Mã hóa mật khẩu
        user.setPassword(
                passwordEncoder.encode(request.password())
        );

        user.setRole("DOCTOR");
        user.setStatus("active");

        user = userRepository.save(user);

        // Tạo thông tin cá nhân
        Information information = new Information(
                user,
                request.name().trim(),
                request.dateOfBirth(),
                request.gender(),
                request.phone() == null ? null : request.phone().trim(),
                request.address()
        );

        information = informationRepository.save(information);

        // Tạo hồ sơ bác sĩ
        Doctor doctor = new Doctor(
                user,
                specialty,
                request.degree(),
                request.experienceYears(),
                request.fee()
        );

        doctor.setIntroduction(
                request.introduction() == null ||
                        request.introduction().isBlank()
                        ? null
                        : request.introduction().trim()
        );

        doctor = doctorRepository.save(doctor);

        // Trả kết quả
        return new DoctorResponse(
                doctor.getId(),
                user.getId(),
                user.getEmail(),
                information.getName(),
                information.getPhone(),

                information.getDateOfBirth(),
                information.getGender(),
                information.getAddress(),

                specialty != null ? specialty.getId() : null,
                specialty != null ? specialty.getName() : null,
                doctor.getDegree(),
                doctor.getExperienceYears(),
                doctor.getFee(),
                information.getPhotoUrl(),
                doctor.getIntroduction()
        );
    }

    // ==========================================
// CẬP NHẬT THÔNG TIN BÁC SĨ
// ==========================================

    @Transactional
    public DoctorResponse updateDoctor(
            Integer doctorId,
            UpdateDoctorRequest request
    ) {

        // 1. Tìm bác sĩ
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy bác sĩ"
                        )
                );

        // 2. Tìm chuyên khoa mới
        Specialty specialty = null;

        if (request.specialtyId() != null) {
            specialty = specialtyRepository
                    .findById(request.specialtyId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Không tìm thấy chuyên khoa"
                            )
                    );
        }

        doctor.setSpecialty(specialty);

        // 3. Lấy tài khoản bác sĩ
        AppUser user = doctor.getUser();

        // 4. Tìm thông tin cá nhân trong bảng information
        List<Information> informationList =
                informationRepository.findAllByUser_Id(user.getId());

        Information information;

        if (informationList.isEmpty()) {

            // Nếu chưa có hồ sơ information thì tạo mới
            information = new Information(
                    user,
                    request.name().trim(),
                    request.dateOfBirth(),
                    request.gender(),
                    request.phone().trim(),
                    request.address()
            );

        } else {

            // Nếu đã có hồ sơ thì cập nhật
            information = informationList.get(0);

            information.setName(request.name().trim());
            information.setDateOfBirth(request.dateOfBirth());
            information.setGender(request.gender());
            information.setPhone(request.phone().trim());
            information.setAddress(request.address());
        }

        informationRepository.save(information);

        // 5. Cập nhật thông tin bảng doctor
        doctor.setSpecialty(specialty);

        doctor.setDegree(
                request.degree() == null || request.degree().isBlank()
                        ? null
                        : request.degree().trim()
        );

        doctor.setExperienceYears(request.experienceYears());
        doctor.setFee(request.fee());

        doctor.setIntroduction(
                request.introduction() == null ||
                        request.introduction().isBlank()
                        ? null
                        : request.introduction().trim()
        );

        doctorRepository.save(doctor);

        // 6. Trả dữ liệu sau khi cập nhật
        return new DoctorResponse(
                doctor.getId(),
                user.getId(),
                user.getEmail(),
                information.getName(),
                information.getPhone(),

                information.getDateOfBirth(),
                information.getGender(),
                information.getAddress(),

                specialty != null ? specialty.getId() : null,
                specialty != null ? specialty.getName() : null,
                doctor.getDegree(),
                doctor.getExperienceYears(),
                doctor.getFee(),
                information.getPhotoUrl(),
                doctor.getIntroduction()
        );
    }

    // ==========================================
    //LẤY DANH SÁCH BÁC SĨ
    // ==========================================

    @Transactional(readOnly = true)
    public List<DoctorResponse> getAllDoctors() {

        return doctorRepository.findAll()
                .stream()
                .map(doctor -> {

                    List<Information> informationList =
                            informationRepository.findAllByUser_Id(
                                    doctor.getUser().getId()
                            );

                    Information information = informationList.isEmpty()
                            ? null
                            : informationList.get(0);

                    String name = information == null
                            ? ""
                            : information.getName();

                    String phone = information == null
                            ? null
                            : information.getPhone();

                    return new DoctorResponse(
                            doctor.getId(),
                            doctor.getUser().getId(),
                            doctor.getUser().getEmail(),
                            name,
                            phone,

                            information != null
                                    ? information.getDateOfBirth()
                                    : null,

                            information != null
                                    ? information.getGender()
                                    : null,

                            information != null
                                    ? information.getAddress()
                                    : null,

                            doctor.getSpecialty() != null
                                    ? doctor.getSpecialty().getId() : null,

                            doctor.getSpecialty() != null
                                    ? doctor.getSpecialty().getName() : null,
                            doctor.getDegree(),
                            doctor.getExperienceYears(),
                            doctor.getFee(),
                            information != null
                                    ? information.getPhotoUrl()
                                    : null,
                            doctor.getIntroduction()
                    );
                })
                .toList();
    }
    // ==========================================
// XÓA BÁC SĨ VÀ TÀI KHOẢN ĐĂNG NHẬP
// ==========================================

    @Transactional
    public void deleteDoctor(Integer doctorId) {

        // 1. Tìm bác sĩ
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy bác sĩ"
                        )
                );

        AppUser user = doctor.getUser();
        Integer userId = user.getId();

        // 2. Kiểm tra bác sĩ đã có lịch hẹn
        if (appointmentRepository
                .existsByTimeSlot_Schedule_Doctor_Id(doctorId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa bác sĩ vì đã có lịch hẹn. Hãy khóa tài khoản thay vì xóa."
            );
        }

        // 3. Kiểm tra bác sĩ đã có lịch làm việc
        if (scheduleRepository.existsByDoctor_Id(doctorId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa bác sĩ vì đã có lịch làm việc. Hãy khóa tài khoản thay vì xóa."
            );
        }

        // 4. Kiểm tra bác sĩ đã có đánh giá
        if (reviewRepository.existsByDoctor_Id(doctorId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa bác sĩ vì đã có đánh giá."
            );
        }

        // 5. Lấy tất cả hồ sơ information của tài khoản
        List<Information> informationList =
                informationRepository.findAllByUser_Id(userId);

        // 6. Kiểm tra các hồ sơ information có dữ liệu liên quan
        for (Information information : informationList) {

            if (appointmentRepository.existsByInformation_Id(
                    information.getId())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Không thể xóa vì hồ sơ cá nhân đang được sử dụng trong lịch hẹn."
                );
            }

            if (reviewRepository.existsByInformation_Id(
                    information.getId())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Không thể xóa vì hồ sơ cá nhân đang liên kết với đánh giá."
                );
            }
        }

        for (Information information : informationList) {
            photoStorageService.delete(information.getPhotoUrl());
        }

        // 7. Xóa thông tin cá nhân
        informationRepository.deleteAll(informationList);
        informationRepository.flush();

        // 8. Xóa hồ sơ bác sĩ
        doctorRepository.delete(doctor);
        doctorRepository.flush();

        // 9. Xóa tài khoản đăng nhập (bao gồm email)
        userRepository.delete(user);
        userRepository.flush();
    }

    // ==========================================
    // 3. LẤY DANH SÁCH CHUYÊN KHOA
    // ==========================================

    @Transactional(readOnly = true)
    public List<Specialty> getAllSpecialties() {

        return specialtyRepository.findAll();
    }

    // ==========================================
    // 4. THÊM CHUYÊN KHOA
    // ==========================================

    @Transactional
    public Specialty addSpecialty(
            SpecialtyRequest request
    ) {

        String name = request.name().trim();

        if (specialtyRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Tên chuyên khoa đã tồn tại"
            );
        }

        Specialty specialty = new Specialty(
                name,
                request.description()
        );

        return specialtyRepository.save(specialty);
    }
    // ==========================================
// CẬP NHẬT CHUYÊN KHOA
// ==========================================

    @Transactional
    public Specialty updateSpecialty(
            Integer id,
            SpecialtyRequest request
    ) {

        // 1. Tìm chuyên khoa
        Specialty specialty = specialtyRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy chuyên khoa"
                        )
                );

        // 2. Chuẩn hóa tên
        String name = request.name().trim();

        // 3. Kiểm tra trùng tên với chuyên khoa khác
        if (specialtyRepository.existsByNameIgnoreCaseAndIdNot(
                name,
                id
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Tên chuyên khoa đã tồn tại"
            );
        }

        // 4. Cập nhật thông tin
        specialty.setName(name);
        specialty.setDescription(request.description());

        // 5. Lưu
        return specialtyRepository.save(specialty);
    }

    // ==========================================
// XÓA CHUYÊN KHOA
// ==========================================

    @Transactional
    public void deleteSpecialty(Integer id) {

        // 1. Tìm chuyên khoa
        Specialty specialty = specialtyRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy chuyên khoa"
                        )
                );

        // 2. Kiểm tra có bác sĩ đang sử dụng chuyên khoa không
        if (doctorRepository.existsBySpecialty_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa chuyên khoa vì vẫn còn bác sĩ đang sử dụng."
            );
        }

        // 3. Xóa chuyên khoa
        specialtyRepository.delete(specialty);
        specialtyRepository.flush();
    }
}
