package vn.edu.nguyendphong.backend.appointment;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import vn.edu.nguyendphong.backend.admin.dto.AdminAppointmentResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository

public interface AppointmentRepository extends JpaRepository<Appointment, Integer> {

    // Tìm lịch hẹn theo mã đặt lịch
    Optional<Appointment> findByBookingCode(String bookingCode);

    // Lấy lịch hẹn của một hồ sơ bệnh nhân
    List<Appointment> findByInformation_Id(Integer informationId);

    // Lấy lịch hẹn theo khung giờ
    List<Appointment> findByTimeSlot_Id(Integer slotId);

    // Lấy lịch hẹn theo trạng thái
    List<Appointment> findByStatus(String status);

    // Kiểm tra mã đặt lịch đã tồn tại
    boolean existsByBookingCode(String bookingCode);

    boolean existsByInformation_Id(Integer informationId);

    @Query("""
                SELECT a
                FROM Appointment a
                JOIN FETCH a.information i
                JOIN FETCH a.timeSlot t
                JOIN FETCH t.schedule s
                JOIN FETCH s.doctor d
                JOIN FETCH d.user u
                WHERE u.email = :email
                  AND LOWER(a.status) <> 'awaiting_payment'
                ORDER BY s.date ASC, t.startTime ASC
            """)
    List<Appointment> findAllByDoctorEmail(
            @Param("email") String email
    );

    @Query("""
                SELECT new vn.edu.nguyendphong.backend.admin.dto.AdminAppointmentResponse(
                    a.id,
                    a.bookingCode,
            
                    slot.id,
                    doctor.id,
            
                    patientInfo.name,
                    patientInfo.phone,
                    COALESCE(doctorInfo.name, doctorUser.email),
                    specialty.name,
            
                    schedule.date,
                    slot.startTime,
                    slot.endTime,
            
                    a.reason,
                    a.status
                )
                FROM Appointment a
                JOIN a.information patientInfo
                JOIN a.timeSlot slot
                JOIN slot.schedule schedule
                JOIN schedule.doctor doctor
                JOIN doctor.user doctorUser
                JOIN doctor.specialty specialty
                LEFT JOIN Information doctorInfo
                    ON doctorInfo.user.id = doctorUser.id
                ORDER BY schedule.date DESC, slot.startTime DESC
            """)
    List<AdminAppointmentResponse> findAllForAdmin();

    long countByStatus(String status);
    // Đếm tổng lịch khám trong khoảng ngày
    @Query("""
    SELECT COUNT(a)
    FROM Appointment a
    JOIN a.timeSlot t
    JOIN t.schedule s
    WHERE s.date >= :startDate
      AND s.date <= :endDate
""")
    long countAppointmentsBetween(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    // Đếm lịch khám theo trạng thái trong tháng
    @Query("""
    SELECT COUNT(a)
    FROM Appointment a
    JOIN a.timeSlot t
    JOIN t.schedule s
    WHERE LOWER(a.status) = LOWER(:status)
      AND s.date >= :startDate
      AND s.date <= :endDate
""")
    long countAppointmentsByStatusBetween(
            @Param("status") String status,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    long countByTimeSlot_Schedule_Date(
            java.time.LocalDate date
    );

    // Kiểm tra bác sĩ đã có lịch hẹn hay chưa
    boolean existsByTimeSlot_Schedule_Doctor_Id(Integer doctorId);

    // Khóa lịch hẹn trong quá trình đổi lịch
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
                SELECT a
                FROM Appointment a
                WHERE a.id = :id
            """)
    Optional<Appointment> findByIdForUpdate(
            @Param("id") Integer id
    );


    @Query("""
    SELECT a
    FROM Appointment a
    JOIN FETCH a.information i
    JOIN FETCH i.user patientUser
    JOIN FETCH a.timeSlot t
    JOIN FETCH t.schedule s
    JOIN FETCH s.doctor d
    JOIN FETCH d.user doctorUser
    JOIN FETCH d.specialty specialty
    WHERE patientUser.id = :userId
    ORDER BY s.date DESC, t.startTime DESC
""")
    List<Appointment> findAllByPatientUserId(
            @Param("userId") Integer userId
    );

}
