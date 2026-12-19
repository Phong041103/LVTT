
package vn.edu.nguyendphong.backend.patient;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import vn.edu.nguyendphong.backend.appointment.AppointmentRepository;
import vn.edu.nguyendphong.backend.patient.dto.*;
import vn.edu.nguyendphong.backend.review.ReviewRepository;
import vn.edu.nguyendphong.backend.user.AppUser;
import vn.edu.nguyendphong.backend.user.UserRepository;

import java.time.LocalDate;
import java.util.List;

@Service
public class PatientProfileService {

    private final UserRepository userRepository;
    private final InformationRepository informationRepository;
    private final AppointmentRepository appointmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final ReviewRepository reviewRepository;

    public PatientProfileService(
            UserRepository userRepository,
            InformationRepository informationRepository,
            AppointmentRepository appointmentRepository,
            PasswordEncoder passwordEncoder, ReviewRepository reviewRepository
    ) {
        this.userRepository = userRepository;
        this.informationRepository = informationRepository;
        this.appointmentRepository = appointmentRepository;
        this.passwordEncoder = passwordEncoder;
        this.reviewRepository = reviewRepository;
    }

    // ==========================================
    // KIỂM TRA TÀI KHOẢN
    // ==========================================

    private AppUser getPatient(String email) {

        AppUser user = userRepository
                .findByEmailIgnoreCase(email.trim())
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
                    "Tài khoản hiện không hoạt động."
            );
        }

        return user;
    }

    // ==========================================
    // KIỂM TRA HỒ SƠ THUỘC TÀI KHOẢN
    // ==========================================

    private Information getOwnedProfile(
            Integer profileId,
            Integer userId
    ) {

        return informationRepository
                .findByIdAndUser_Id(profileId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy hồ sơ hoặc bạn không có quyền truy cập."
                ));
    }

    // ==========================================
    // KIỂM TRA NGÀY SINH
    // ==========================================

    private void validateDate(LocalDate date) {

        if (date != null && date.isAfter(LocalDate.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ngày sinh không được nằm trong tương lai."
            );
        }
    }

    // ==========================================
    // CHUYỂN ENTITY THÀNH DTO
    // ==========================================

    private PatientProfileResponse toResponse(
            Information information
    ) {

        return new PatientProfileResponse(
                information.getId(),
                information.getName(),
                information.getDateOfBirth(),
                information.getGender(),
                information.getPhone(),
                information.getAddress(),
                information.getPhotoUrl(),
                information.isPrimary()
        );
    }

    // ==========================================
    // 1. LẤY DANH SÁCH HỒ SƠ
    // ==========================================

    @Transactional(readOnly = true)
    public List<PatientProfileResponse> getMyProfiles(
            String email
    ) {

        AppUser user = getPatient(email);

        return informationRepository
                .findAllByUser_Id(user.getId())
                .stream()
                .sorted((a, b) ->
                        Boolean.compare(
                                b.isPrimary(),
                                a.isPrimary()
                        )
                )
                .map(this::toResponse)
                .toList();
    }

    // ==========================================
    // 2. TẠO HỒ SƠ MỚI
    // ==========================================

    @Transactional
    public PatientProfileResponse createProfile(
            String email,
            PatientProfileRequest request
    ) {

        AppUser user = getPatient(email);

        if (request == null || request.name() == null ||
                request.name().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập họ tên."
            );
        }

        validateDate(request.dateOfBirth());

        List<Information> profiles =
                informationRepository.findAllByUser_Id(user.getId());

        Information information = new Information();

        information.setUser(user);
        information.setName(request.name().trim());
        information.setDateOfBirth(request.dateOfBirth());
        information.setGender(clean(request.gender()));
        information.setPhone(clean(request.phone()));
        information.setAddress(clean(request.address()));

        // Hồ sơ đầu tiên tự động là hồ sơ cá nhân.
        // Các hồ sơ sau là hồ sơ người thân.
        information.setPrimary(profiles.isEmpty());

        Information saved = informationRepository.save(information);

        return toResponse(saved);
    }

    // ==========================================
    // 3. CẬP NHẬT HỒ SƠ
    // ==========================================

    @Transactional
    public PatientProfileResponse updateProfile(
            String email,
            Integer profileId,
            PatientProfileRequest request
    ) {

        AppUser user = getPatient(email);

        Information information = getOwnedProfile(
                profileId,
                user.getId()
        );

        if (request == null ||
                request.name() == null ||
                request.name().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập họ tên."
            );
        }

        validateDate(request.dateOfBirth());

        information.setName(request.name().trim());
        information.setDateOfBirth(request.dateOfBirth());
        information.setGender(clean(request.gender()));
        information.setPhone(clean(request.phone()));
        information.setAddress(clean(request.address()));

        return toResponse(informationRepository.save(information));
    }

    // ==========================================
    // 4. THAY ĐỔI HỒ SƠ CHÍNH
    // ==========================================

    @Transactional
    public PatientProfileResponse setPrimaryProfile(
            String email,
            Integer profileId
    ) {

        AppUser user = getPatient(email);

        Information selected = getOwnedProfile(
                profileId,
                user.getId()
        );

        List<Information> profiles =
                informationRepository.findAllByUser_Id(user.getId());

        // Bỏ đánh dấu hồ sơ chính cũ.
        for (Information profile : profiles) {
            profile.setPrimary(false);
        }

        // Đánh dấu hồ sơ được chọn.
        selected.setPrimary(true);

        informationRepository.saveAll(profiles);

        return toResponse(selected);
    }

    // ==========================================
    // 5. XÓA HỒ SƠ NGƯỜI THÂN
    // ==========================================

    @Transactional
    public void deleteProfile(
            String email,
            Integer profileId
    ) {

        AppUser user = getPatient(email);

        Information information = getOwnedProfile(
                profileId,
                user.getId()
        );

        // Không cho xóa hồ sơ cá nhân chính.
        if (information.isPrimary()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa hồ sơ cá nhân chính. Hãy chọn hồ sơ khác làm hồ sơ chính trước."
            );
        }

        // Không xóa hồ sơ đã được dùng để đặt lịch.
        if (appointmentRepository.existsByInformation_Id(profileId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa hồ sơ vì đã có lịch khám liên quan."
            );
        }

        informationRepository.delete(information);
    }

    // ==========================================
    // 6. ĐỔI MẬT KHẨU
    // ==========================================

    @Transactional
    public void changePassword(
            String email,
            ChangePatientPasswordRequest request
    ) {

        AppUser user = getPatient(email);

        if (!passwordEncoder.matches(
                request.currentPassword(),
                user.getPassword()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mật khẩu hiện tại không chính xác."
            );
        }

        if (!request.newPassword().equals(
                request.confirmNewPassword()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mật khẩu xác nhận không khớp."
            );
        }

        if (passwordEncoder.matches(
                request.newPassword(),
                user.getPassword()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mật khẩu mới phải khác mật khẩu hiện tại."
            );
        }

        user.setPassword(
                passwordEncoder.encode(request.newPassword())
        );
    }

    private String clean(String value) {
        return value == null || value.isBlank()
                ? null
                : value.trim();
    }
}
