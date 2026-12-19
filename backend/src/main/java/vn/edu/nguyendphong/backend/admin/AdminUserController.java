package vn.edu.nguyendphong.backend.admin;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import vn.edu.nguyendphong.backend.admin.dto.UpdateAccountStatusRequest;
import vn.edu.nguyendphong.backend.admin.dto.UserAdminResponse;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {
    private final AdminUserService userService;

    public AdminUserController(
            AdminUserService userService
    ) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserAdminResponse> getUsers() {
        return userService.getUsers();
    }

    @PatchMapping("/{id}/status")
    public UserAdminResponse updateStatus(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateAccountStatusRequest request,
            @AuthenticationPrincipal UserDetails admin
    ) {
        return userService.updateStatus(
                id,
                request,
                admin.getUsername()
        );
    }
}
