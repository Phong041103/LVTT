package vn.edu.nguyendphong.backend.storage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class DoctorPhotoStorageService {
    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;
    private static final int MAX_IMAGE_DIMENSION = 6000;
    private static final String PUBLIC_PREFIX = "/uploads/doctors/";

    @Value("${app.upload.dir:uploads}")
    private String uploadDirectory;

    public String store(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng chọn ảnh bác sĩ."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ảnh không được vượt quá 5 MB."
            );
        }

        String contentType = file.getContentType();

        if (!"image/jpeg".equalsIgnoreCase(contentType)
                && !"image/png".equalsIgnoreCase(contentType)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ hỗ trợ ảnh JPG hoặc PNG."
            );
        }

        try {
            byte[] bytes = file.getBytes();

            boolean isPng = bytes.length >= 8
                    && (bytes[0] & 0xFF) == 0x89
                    && bytes[1] == 0x50
                    && bytes[2] == 0x4E
                    && bytes[3] == 0x47
                    && bytes[4] == 0x0D
                    && bytes[5] == 0x0A
                    && bytes[6] == 0x1A
                    && bytes[7] == 0x0A;

            boolean isJpeg = bytes.length >= 3
                    && (bytes[0] & 0xFF) == 0xFF
                    && (bytes[1] & 0xFF) == 0xD8
                    && (bytes[2] & 0xFF) == 0xFF;

            if (("image/png".equalsIgnoreCase(contentType) && !isPng)
                    || ("image/jpeg".equalsIgnoreCase(contentType) && !isJpeg)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Định dạng ảnh không khớp với nội dung file."
                );
            }

            BufferedImage image = ImageIO.read(
                    new ByteArrayInputStream(bytes)
            );

            if (image == null
                    || image.getWidth() < 1
                    || image.getHeight() < 1
                    || image.getWidth() > MAX_IMAGE_DIMENSION
                    || image.getHeight() > MAX_IMAGE_DIMENSION) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Ảnh không hợp lệ hoặc kích thước quá lớn."
                );
            }

            String extension = isPng ? ".png" : ".jpg";

            Path doctorDirectory = Paths.get(uploadDirectory)
                    .toAbsolutePath()
                    .normalize()
                    .resolve("doctors");

            Files.createDirectories(doctorDirectory);

            String fileName = UUID.randomUUID() + extension;

            Path destination = doctorDirectory
                    .resolve(fileName)
                    .normalize();

            if (!destination.startsWith(doctorDirectory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Tên file ảnh không hợp lệ."
                );
            }

            Files.write(destination, bytes);

            return PUBLIC_PREFIX + fileName;

        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể lưu ảnh bác sĩ."
            );
        }
    }

    public void delete(String photoUrl) {

        if (photoUrl == null || !photoUrl.startsWith(PUBLIC_PREFIX)) {
            return;
        }

        String fileName = photoUrl.substring(PUBLIC_PREFIX.length());

        if (fileName.isBlank()
                || fileName.contains("/")
                || fileName.contains("\\")) {
            return;
        }

        Path doctorDirectory = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize()
                .resolve("doctors");

        Path target = doctorDirectory
                .resolve(fileName)
                .normalize();

        if (!target.startsWith(doctorDirectory)) {
            return;
        }

        try {
            Files.deleteIfExists(target);
        } catch (IOException ignored) {
            // Không làm hỏng thao tác cập nhật hồ sơ nếu không xóa được ảnh cũ.
        }
    }
}
