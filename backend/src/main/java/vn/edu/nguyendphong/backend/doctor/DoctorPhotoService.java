package vn.edu.nguyendphong.backend.doctor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import vn.edu.nguyendphong.backend.patient.Information;
import vn.edu.nguyendphong.backend.patient.InformationRepository;
import vn.edu.nguyendphong.backend.storage.DoctorPhotoStorageService;

@Service
public class DoctorPhotoService {
    private final DoctorRepository doctorRepository;
    private final InformationRepository informationRepository;
    private final DoctorPhotoStorageService photoStorageService;

    public DoctorPhotoService(
            DoctorRepository doctorRepository,
            InformationRepository informationRepository,
            DoctorPhotoStorageService photoStorageService
    ) {
        this.doctorRepository = doctorRepository;
        this.informationRepository = informationRepository;
        this.photoStorageService = photoStorageService;
    }

    // Lấy thông tin cá nhân của bác sĩ
    private Information getDoctorInformation(Doctor doctor) {

        return informationRepository
                .findFirstByUser_IdOrderByIdAsc(
                        doctor.getUser().getId()
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy thông tin cá nhân bác sĩ."
                ));
    }

    // Admin cập nhật ảnh bác sĩ
    @Transactional
    public String updateDoctorPhoto(
            Integer doctorId,
            MultipartFile photo
    ) {

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy bác sĩ."
                ));

        Information information = getDoctorInformation(doctor);

        // Lưu ảnh mới
        String newPhotoUrl = photoStorageService.store(photo);

        // Lấy ảnh cũ
        String oldPhotoUrl = information.getPhotoUrl();

        // Cập nhật bảng information
        information.setPhotoUrl(newPhotoUrl);

        informationRepository.save(information);

        // Xóa ảnh cũ
        photoStorageService.delete(oldPhotoUrl);

        return newPhotoUrl;
    }

    // Bác sĩ tự cập nhật ảnh đại diện
    @Transactional
    public String updateMyPhoto(
            String email,
            MultipartFile photo
    ) {

        Doctor doctor = doctorRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy hồ sơ bác sĩ."
                ));

        Information information = getDoctorInformation(doctor);

        // Lưu ảnh mới
        String newPhotoUrl = photoStorageService.store(photo);

        // Lấy ảnh cũ
        String oldPhotoUrl = information.getPhotoUrl();

        // Cập nhật bảng information
        information.setPhotoUrl(newPhotoUrl);

        informationRepository.save(information);

        // Xóa ảnh cũ
        photoStorageService.delete(oldPhotoUrl);

        return newPhotoUrl;
    }
}
