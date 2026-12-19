package vn.edu.nguyendphong.backend.schedule;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import vn.edu.nguyendphong.backend.admin.dto.AdminAvailableSlotResponse;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TimeSlotRepository extends JpaRepository<TimeSlot, Integer> {

    // Lấy tất cả khung giờ của một lịch làm việc
    List<TimeSlot> findBySchedule_Id(Integer scheduleId);

    // Lấy khung giờ theo lịch và trạng thái
    List<TimeSlot> findBySchedule_IdAndStatus(
            Integer scheduleId,
            String status
    );

    // Tìm khung giờ theo trạng thái
    List<TimeSlot> findByStatus(String status);

    // Tìm một khung giờ theo ID và trạng thái
    Optional<TimeSlot> findByIdAndStatus(
            Integer id,
            String status
    );

    // Kiểm tra khung giờ đã tồn tại trong lịch chưa
    boolean existsBySchedule_IdAndStartTimeAndEndTime(
            Integer scheduleId,
            LocalTime startTime,
            LocalTime endTime
    );

    List<TimeSlot> findBySchedule_IdOrderByStartTimeAsc(Integer scheduleId);

    //kiểm tra khung giờ mới có bị trùng với khung giờ cũ hay không
    boolean existsBySchedule_IdAndStartTimeLessThanAndEndTimeGreaterThan(
            Integer scheduleId,
            java.time.LocalTime endTime,
            java.time.LocalTime startTime
    );

    List<TimeSlot> findAllBySchedule_IdOrderByStartTimeAsc(
            Integer scheduleId
    );

    // Lấy các khung giờ còn trống của bác sĩ theo ngày
    List<TimeSlot>
    findBySchedule_Doctor_IdAndSchedule_DateAndStatusOrderByStartTimeAsc(
            Integer doctorId,
            LocalDate date,
            String status
    );

    // Khóa khung giờ khi thực hiện đổi lịch
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
                SELECT t
                FROM TimeSlot t
                WHERE t.id = :id
            """)
    Optional<TimeSlot> findByIdForUpdate(
            @Param("id") Integer id
    );

    @Query("""
                SELECT new vn.edu.nguyendphong.backend.admin.dto.AdminAvailableSlotResponse(
                    t.id,
                    s.date,
                    t.startTime,
                    t.endTime
                )
                FROM TimeSlot t
                JOIN t.schedule s
                WHERE s.doctor.id = :doctorId
                  AND (
                      s.date > :today
                      OR (s.date = :today AND t.startTime > :currentTime)
                  )
                  AND LOWER(t.status) = 'available'
                ORDER BY s.date ASC, t.startTime ASC
            """)
    List<AdminAvailableSlotResponse> findAvailableSlotsForDoctor(
            @Param("doctorId") Integer doctorId,
            @Param("today") LocalDate today,
            @Param("currentTime") LocalTime currentTime
    );
}
