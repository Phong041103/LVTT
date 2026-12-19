package vn.edu.nguyendphong.backend.specialty;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface  SpecialtyRepository extends JpaRepository<Specialty, Integer> {
    Optional<Specialty> findByName(String name);

    boolean existsByNameIgnoreCase(String name);

    // Kiểm tra tên đã được chuyên khoa khác sử dụng chưa
    boolean existsByNameIgnoreCaseAndIdNot(
            String name,
            Integer id
    );
}
