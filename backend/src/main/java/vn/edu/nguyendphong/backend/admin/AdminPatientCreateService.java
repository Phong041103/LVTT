package vn.edu.nguyendphong.backend.admin;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.admin.dto.CreatePatientRequest;
import vn.edu.nguyendphong.backend.admin.dto.CreatePatientResponse;
import vn.edu.nguyendphong.backend.admin.dto.PatientAccountOption;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.user.AppUser;
import vn.edu.nguyendphong.backend.user.UserRepository;

import java.util.List;
import java.util.Locale;

@Service
public class AdminPatientCreateService {
    private final UserRepository userRepository;
    private final InformationRepository informationRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminPatientCreateService(
            UserRepository userRepository,
            InformationRepository informationRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.informationRepository = informationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public CreatePatientResponse createPatient(
            CreatePatientRequest request
    ) {

        // 1. Kiểm tra dữ liệu đầu vào
        if (request.email() == null || request.email().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập email."
            );
        }

        if (request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập họ tên bệnh nhân."
            );
        }

        if (request.phone() == null || request.phone().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập số điện thoại."
            );
        }

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        // 2. Tìm tài khoản bằng email
        AppUser user = userRepository.findByEmailIgnoreCase(email)
                .orElse(null);

        boolean accountCreated = false;

        if (user != null) {

            // Email đã tồn tại: chỉ chấp nhận tài khoản PATIENT
            if (!"PATIENT".equalsIgnoreCase(user.getRole())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Email này đã được sử dụng bởi tài khoản không phải bệnh nhân."
                );
            }

        } else {

            // 3. Không tìm thấy tài khoản: tạo tài khoản mới
            if (request.password() == null ||
                    request.password().length() < 8) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Bệnh nhân chưa có tài khoản. Mật khẩu ban đầu phải có ít nhất 8 ký tự."
                );
            }

            user = new AppUser();

            user.setEmail(email);
            user.setPassword(
                    passwordEncoder.encode(request.password())
            );
            user.setRole("PATIENT");
            user.setStatus("active");

            user = userRepository.save(user);

            accountCreated = true;
        }

        // 4. Tìm hồ sơ trùng trong cùng tài khoản
        List<Information> profiles =
                informationRepository.findAllByUser_Id(user.getId());

        Information information = profiles.stream()
                .filter(item ->
                        item.getName() != null &&
                                item.getPhone() != null &&
                                item.getName().trim().equalsIgnoreCase(
                                        request.name().trim()
                                ) &&
                                item.getPhone().trim().equals(
                                        request.phone().trim()
                                )
                )
                .findFirst()
                .orElse(null);

        // 5. Nếu chưa có hồ sơ phù hợp thì tạo hồ sơ mới
        if (information == null) {
            information = new Information();
            information.setUser(user);
        }

        // 6. Lưu thông tin bệnh nhân
        information.setName(request.name().trim());
        information.setDateOfBirth(request.dateOfBirth());
        information.setGender(
                request.gender() == null || request.gender().isBlank()
                        ? null
                        : request.gender().trim()
        );
        information.setPhone(request.phone().trim());
        information.setAddress(
                request.address() == null
                        ? null
                        : request.address().trim()
        );

        Information savedInformation =
                informationRepository.save(information);

        String message;

        if (accountCreated) {
            message = "Đã tạo tài khoản và hồ sơ bệnh nhân thành công.";
        } else if (information.getId() != null) {
            message = "Đã lưu hồ sơ bệnh nhân vào tài khoản hiện có.";
        } else {
            message = "Đã lưu hồ sơ bệnh nhân.";
        }

        return new CreatePatientResponse(
                savedInformation.getId(),
                user.getId(),
                user.getEmail(),
                savedInformation.getName(),
                savedInformation.getDateOfBirth(),
                savedInformation.getGender(),
                savedInformation.getPhone(),
                savedInformation.getAddress(),
                accountCreated,
                message
        );
    }
    @Transactional(readOnly = true)
    public List<PatientAccountOption> searchAccounts(String keyword) {

        if (keyword == null || keyword.trim().length() < 3) {
            return List.of();
        }

        return userRepository
                .findTop10ByEmailContainingIgnoreCaseOrderByEmailAsc(
                        keyword.trim()
                )
                .stream()
                .map(user -> new PatientAccountOption(
                        user.getId(),
                        user.getEmail(),
                        user.getRole(),
                        user.getStatus()
                ))
                .toList();
    }
}
