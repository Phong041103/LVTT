package vn.edu.nguyendphong.backend.schedule;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface  ScheduleRepository extends JpaRepository<Schedule, Integer> {
    // Lấy lịch làm việc của bs
    List<Schedule> findByDoctor_Id(Integer doctorId);

    // Kiểm tra bác sĩ đã có lịch làm việc hay chưa
    boolean existsByDoctor_Id(Integer doctorId);

    // Lấy lịch làm việc của bs theo ngày
    List<Schedule> findByDoctor_IdAndDate(
            Integer doctorId,
            LocalDate date
    );

    List<Schedule> findAllByOrderByDateDesc();
    // Kiểm tra bs đã có lịch trong ca đó chưa
    boolean existsByDoctor_IdAndDateAndShift(
            Integer doctorId,
            LocalDate date,
            Shift shift
    );
    List<Schedule> findByDoctor_User_EmailOrderByDateAsc(
            String email
    );
}
