package vn.edu.nguyendphong.backend.patient;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

@Repository
public interface InformationRepository extends JpaRepository<Information, Integer> {
    List<Information> findAllByUser_Id(Integer userId);
    Optional<Information> findByIdAndUser_Id(
            Integer id,
            Integer userId
    );
    List<Information> findByPhone(String phone);
    long countByUser_Status(String status);

    @Query("""
    SELECT i
    FROM Information i
    JOIN FETCH i.user u
    WHERE u.role = :role
    ORDER BY i.id DESC
""")
    List<Information> findAllByUserRole(
            @Param("role") String role
    );

    Optional<Information> findByIdAndUser_Role(
            Integer id,
            String role
    );

    Optional<Information> findFirstByUser_IdOrderByIdAsc(
            Integer userId
    );
}
