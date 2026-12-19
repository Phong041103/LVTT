package vn.edu.nguyendphong.backend.admin;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.admin.dto.PatientAdminResponse;
import vn.edu.nguyendphong.backend.admin.dto.UpdatePatientRequest;
import vn.edu.nguyendphong.backend.appointment.AppointmentRepository;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.review.ReviewRepository;

import java.util.List;

@Service
public class AdminPatientService {
    private final InformationRepository informationRepository;
    private final AppointmentRepository appointmentRepository;
    private final ReviewRepository reviewRepository;

    public AdminPatientService(
            InformationRepository informationRepository, AppointmentRepository appointmentRepository, ReviewRepository reviewRepository
    ) {
        this.informationRepository = informationRepository;
        this.appointmentRepository = appointmentRepository;
        this.reviewRepository = reviewRepository;
    }

    // Danh sách hồ sơ bệnh nhân
    @Transactional(readOnly = true)
    public List<PatientAdminResponse> getPatients() {

        return informationRepository
                .findAllByUserRole("PATIENT")
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Cập nhật hồ sơ bệnh nhân
    @Transactional
    public PatientAdminResponse updatePatient(
            Integer informationId,
            UpdatePatientRequest request
    ) {

        Information information = informationRepository
                .findByIdAndUser_Role(
                        informationId,
                        "PATIENT"
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Không tìm thấy hồ sơ bệnh nhân"
                        )
                );

        information.setName(request.name().trim());
        information.setDateOfBirth(request.date());
        information.setGender(request.gender());
        information.setPhone(request.phone());
        information.setAddress(request.address());

        informationRepository.save(information);

        return toResponse(information);
    }

    private PatientAdminResponse toResponse(
            Information information
    ) {

        return new PatientAdminResponse(
                information.getId(),
                information.getUser().getId(),
                information.getUser().getEmail(),
                information.getName(),
                information.getDateOfBirth(),
                information.getGender(),
                information.getPhone(),
                information.getAddress(),
                information.getUser().getStatus()
        );
    }

    @Transactional
    public void deletePatient(Integer id) {
        var patient = informationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy hồ sơ bệnh nhân."
                ));

        if (appointmentRepository.existsByInformation_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa bệnh nhân vì hồ sơ đã có lịch khám."
            );
        }

        informationRepository.delete(patient);
    }

}
