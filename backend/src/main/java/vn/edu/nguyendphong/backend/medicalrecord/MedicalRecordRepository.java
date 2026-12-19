package vn.edu.nguyendphong.backend.medicalrecord;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface  MedicalRecordRepository extends JpaRepository<MedicalRecord, Integer> {
    // Tìm bệnh án theo lịch hẹn
    Optional<MedicalRecord> findByAppointment_Id(
            Integer appointmentId
    );

    // Kiểm tra lịch hẹn đã có bệnh án chưa
    boolean existsByAppointment_Id(Integer appointmentId);
}
