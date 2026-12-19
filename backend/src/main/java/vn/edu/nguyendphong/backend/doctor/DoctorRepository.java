package vn.edu.nguyendphong.backend.doctor;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import vn.edu.nguyendphong.backend.schedule.Schedule;

import java.util.List;
import java.util.Optional;

@Repository
public interface  DoctorRepository extends JpaRepository<Doctor, Integer> {
    //Tìm theo user
    Optional<Doctor> findByUser_Id(Integer userId);

    //Tìm bs theo khoa
    List<Doctor> findBySpecialty_Id(Integer specialtyId);

    //KT tk có hồ sơ bs
    boolean existsByUser_Id(Integer userId);

    //tìm theo tk và khoa
    Optional<Doctor> findByUser_IdAndSpecialty_Id(
            Integer userId,
            Integer specialtyId
    );

    Optional<Doctor> findByUser_Email(String email);

    // Kiểm tra chuyên khoa có bác sĩ đang sử dụng hay không
    boolean existsBySpecialty_Id(Integer specialtyId);



    // Lấy bác sĩ đang hoạt động
    List<Doctor> findAllByUser_StatusIgnoreCaseOrderByIdAsc(
            String status
    );

    // Lấy bác sĩ theo chuyên khoa và trạng thái
    List<Doctor> findBySpecialty_IdAndUser_StatusIgnoreCaseOrderByIdAsc(
            Integer specialtyId,
            String status
    );

    // Đếm số bác sĩ đang hoạt động thuộc chuyên khoa
    long countBySpecialty_IdAndUser_StatusIgnoreCase(
            Integer specialtyId,
            String status
    );

}
