package vn.edu.nguyendphong.backend.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface  UserRepository extends JpaRepository<AppUser, Integer> {
    Optional<AppUser> findByEmail(String email);
    boolean existsByEmail(String email);
    Optional<AppUser> findByEmailAndRole(
            String email,
            String role
    );
    Optional<AppUser> findByGoogleSub(String googleSub);

    long countByRole(String role);
    long count();

    List<AppUser> findAllByOrderByIdDesc();

    List<AppUser> findAllByRoleOrderByIdDesc(String role);

    Optional<AppUser> findByEmailIgnoreCase(String email);

    List<AppUser> findTop10ByEmailContainingIgnoreCaseOrderByEmailAsc(
            String keyword
    );
}
