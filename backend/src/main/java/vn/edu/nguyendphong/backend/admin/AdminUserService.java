package vn.edu.nguyendphong.backend.admin;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.admin.dto.UpdateAccountStatusRequest;
import vn.edu.nguyendphong.backend.admin.dto.UserAdminResponse;
import vn.edu.nguyendphong.backend.user.AppUser;
import vn.edu.nguyendphong.backend.user.UserRepository;

import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class AdminUserService {
    private final UserRepository userRepository;

    private static final Set<String> ALLOWED_STATUS =
            Set.of("active", "inactive", "locked");

    public AdminUserService(
            UserRepository userRepository
    ) {
        this.userRepository = userRepository;
    }

    // Danh sách tài khoản
    @Transactional(readOnly = true)
    public List<UserAdminResponse> getUsers() {

        return userRepository.findAllByOrderByIdDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Khóa hoặc mở tài khoản
    @Transactional
    public UserAdminResponse updateStatus(
            Integer id,
            UpdateAccountStatusRequest request,
            String adminEmail
    ) {

        String newStatus = request.status()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (!ALLOWED_STATUS.contains(newStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Trạng thái phải là active, inactive hoặc locked"
            );
        }

        AppUser user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy tài khoản"
                        )
                );

        // Không cho Admin tự khóa chính mình
        if (user.getEmail().equalsIgnoreCase(adminEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không thể khóa tài khoản đang đăng nhập"
            );
        }

        user.setStatus(newStatus);

        user = userRepository.save(user);

        return toResponse(user);
    }

    private UserAdminResponse toResponse(AppUser user) {

        return new UserAdminResponse(
                user.getId(),
                user.getEmail(),
                user.getRole(),
                user.getStatus(),
                user.getGoogleSub() != null
        );
    }
}
