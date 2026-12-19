package vn.edu.nguyendphong.backend.admin;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.edu.nguyendphong.backend.admin.dto.AdminMedicalRecordResponse;
import vn.edu.nguyendphong.backend.appointment.Appointment;
import vn.edu.nguyendphong.backend.doctor.Doctor;
import vn.edu.nguyendphong.backend.medicalrecord.MedicalRecord;
import vn.edu.nguyendphong.backend.medicalrecord.MedicalRecordRepository;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.schedule.Schedule;
import vn.edu.nguyendphong.backend.schedule.TimeSlot;

import java.util.List;

@Service
public class AdminMedicalRecordService {
    private final MedicalRecordRepository medicalRecordRepository;
    private final InformationRepository informationRepository;

    public AdminMedicalRecordService(
            MedicalRecordRepository medicalRecordRepository,
            InformationRepository informationRepository
    ) {
        this.medicalRecordRepository = medicalRecordRepository;
        this.informationRepository = informationRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminMedicalRecordResponse> getAllMedicalRecords() {

        return medicalRecordRepository.findAll(
                        Sort.by(Sort.Direction.DESC, "id")
                ).stream()
                .map(this::toResponse)
                .toList();
    }

    private AdminMedicalRecordResponse toResponse(
            MedicalRecord record
    ) {

        Appointment appointment = record.getAppointment();

        String bookingCode = null;
        String patientName = null;
        String patientPhone = null;
        String doctorName = null;

        java.time.LocalDate appointmentDate = null;
        java.time.LocalTime appointmentTime = null;

        if (appointment != null) {

            bookingCode = appointment.getBookingCode();

            Information patient = appointment.getInformation();

            if (patient != null) {
                patientName = patient.getName();
                patientPhone = patient.getPhone();
            }

            TimeSlot slot = appointment.getTimeSlot();

            if (slot != null) {

                appointmentTime = slot.getStartTime();

                Schedule schedule = slot.getSchedule();

                if (schedule != null) {

                    appointmentDate = schedule.getDate();

                    Doctor doctor = schedule.getDoctor();

                    if (doctor != null && doctor.getUser() != null) {

                        doctorName = doctor.getUser().getEmail();

                        List<Information> doctorProfiles =
                                informationRepository.findAllByUser_Id(
                                        doctor.getUser().getId()
                                );

                        if (!doctorProfiles.isEmpty()
                                && doctorProfiles.get(0).getName() != null) {
                            doctorName = doctorProfiles.get(0).getName();
                        }
                    }
                }
            }
        }

        return new AdminMedicalRecordResponse(
                record.getId(),
                bookingCode,
                patientName,
                patientPhone,
                doctorName,
                appointmentDate,
                appointmentTime,
                record.getSymptoms(),
                record.getDiagnosis(),
                record.getPrescription(),
                record.getNote()
        );
    }
}
