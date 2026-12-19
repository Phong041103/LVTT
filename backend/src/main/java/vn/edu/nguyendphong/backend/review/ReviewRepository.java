
package vn.edu.nguyendphong.backend.review;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Integer> {

    // Kiểm tra lịch hẹn đã được đánh giá chưa
    boolean existsByAppointment_Id(Integer appointmentId);

    // Tìm đánh giá theo lịch hẹn
    Optional<Review> findByAppointment_Id(Integer appointmentId);

    // Lấy đánh giá đang hiển thị của bác sĩ
    List<Review> findByDoctor_IdAndVisibleTrueOrderByCreatedAtDesc(
            Integer doctorId
    );

    // Lấy tất cả đánh giá của bác sĩ, kể cả đánh giá đã ẩn
    List<Review> findByDoctor_IdOrderByCreatedAtDesc(
            Integer doctorId
    );

    // Lấy đánh giá của bệnh nhân
    List<Review> findByInformation_IdOrderByCreatedAtDesc(
            Integer informationId
    );

    // Lấy tất cả đánh giá đang hiển thị
    List<Review> findByVisibleTrueOrderByCreatedAtDesc();

    // Kiểm tra bác sĩ có đánh giá hay chưa
    boolean existsByDoctor_Id(Integer doctorId);

    // Kiểm tra bệnh nhân có đánh giá hay chưa
    boolean existsByInformation_Id(Integer informationId);

    // Lấy đánh giá đang hiển thị của một bác sĩ
    List<Review> findByDoctor_IdAndVisibleTrue(Integer doctorId);

    List<Review> findByInformation_User_IdAndVisibleTrueOrderByCreatedAtDesc(
            Integer userId
    );

    // Lấy tất cả đánh giá, sắp xếp mới nhất trước
    List<Review> findAllByOrderByCreatedAtDesc();

    // Kiểm tra đánh giá tồn tại
    boolean existsById(Integer id);
}
