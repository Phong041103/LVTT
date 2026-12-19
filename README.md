# DT01 – Website đặt lịch khám bệnh

Hệ thống hỗ trợ bệnh nhân tìm kiếm bác sĩ, xem chuyên khoa và đặt lịch khám trực tuyến; bác sĩ quản lý lịch làm việc, lịch hẹn và hồ sơ khám bệnh; quản trị viên quản lý dữ liệu và theo dõi hoạt động của hệ thống.

## 1. Công nghệ sử dụng

### Backend
- Java 21
- Spring Boot 4.1.2
- Spring Web MVC
- Spring Data JPA / Hibernate
- Spring Security
- JWT (JSON Web Token)
- MySQL
- Maven
- Google API Client – hỗ trợ đăng nhập Google
- VNPAY Sandbox – tích hợp thanh toán thử nghiệm

### Frontend
- React 19
- Vite 8
- React Router
- Axios
- `@react-oauth/google`

## 2. Chức năng chính

### Khách hàng / Bệnh nhân
- Đăng ký, đăng nhập tài khoản.
- Đăng nhập bằng Google.
- Xem danh sách chuyên khoa.
- Tìm kiếm và xem danh sách bác sĩ.
- Xem thông tin chi tiết bác sĩ.
- Đặt lịch khám theo khung giờ còn trống.
- Theo dõi lịch hẹn.
- Xem và cập nhật thông tin hồ sơ cá nhân.
- Thanh toán lịch khám qua luồng tích hợp VNPAY.
- Xem kết quả thanh toán.

### Bác sĩ
- Xem trang tổng quan.
- Quản lý thông tin hồ sơ bác sĩ.
- Đăng ký và quản lý lịch làm việc.
- Xem, xác nhận và xử lý lịch hẹn.
- Quản lý hồ sơ khám bệnh.
- Xem đánh giá của bệnh nhân.

### Quản trị viên
- Xem thống kê trên trang tổng quan.
- Quản lý bệnh nhân.
- Quản lý bác sĩ.
- Quản lý chuyên khoa.
- Quản lý tài khoản.
- Quản lý lịch hẹn.
- Quản lý lịch làm việc.
- Quản lý thanh toán.
- Quản lý đánh giá.
- Quản lý hồ sơ khám bệnh.

## 3. Cấu trúc thư mục

```text
LVTT/
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/vn/edu/nguyendphong/backend/
│   │       └── resources/
│   │           └── application.properties
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── layouts/
│   │   └── pages/
│   │       ├── admin/
│   │       ├── auth/
│   │       ├── doctor/
│   │       └── patient/
│   ├── package.json
│   └── vite.config.js
└── lvtt.sql
```

## 4. Yêu cầu môi trường

Cài đặt các phần mềm sau trước khi chạy dự án:

- JDK 21.
- Node.js và npm (phiên bản tương thích với Vite trong `package.json`).
- MySQL Server và MySQL Workbench.
- IntelliJ IDEA (khuyến nghị) hoặc IDE hỗ trợ Java.
- Visual Studio Code hoặc IDE hỗ trợ React.

## 5. Cài đặt cơ sở dữ liệu

1. Khởi động MySQL Server.
2. Mở MySQL Workbench và kết nối đến máy chủ MySQL.
3. Mở file `lvtt.sql` trong thư mục gốc dự án.
4. Chạy toàn bộ nội dung SQL để tạo cơ sở dữ liệu và các bảng.
5. Kiểm tra cơ sở dữ liệu `lvtt` đã được tạo.

Các bảng chính trong bản SQL hiện tại gồm:

- `user`
- `information`
- `doctor`
- `specialty`
- `schedules`
- `time_slots`
- `appointments`
- `medical_records`
- `payments`
- `reviews`

> Nên sao lưu dữ liệu trước khi chạy lại file SQL trên cơ sở dữ liệu đang có dữ liệu.

## 6. Cấu hình Backend

Mở thư mục `backend` bằng IntelliJ IDEA hoặc terminal.

### 6.1. Cấu hình kết nối MySQL và dịch vụ

Backend đọc một số cấu hình từ biến môi trường. Có thể thiết lập các biến sau trước khi chạy:

| Biến môi trường | Ý nghĩa | Giá trị mặc định trong cấu hình hiện tại |
|---|---|---|
| `SERVER_PORT` | Cổng backend | `8080` |
| `DB_URL` | JDBC URL của MySQL | `jdbc:mysql://localhost:3306/lvtt...` |
| `DB_USERNAME` | Tài khoản MySQL | `root` |
| `DB_PASSWORD` | Mật khẩu MySQL | Cần tự cấu hình |
| `JWT_SECRET` | Khóa bí mật ký JWT | Cần thay bằng khóa riêng, an toàn |
| `UPLOAD_DIR` | Thư mục lưu ảnh tải lên | `uploads` |
| `VNPAY_TMN_CODE` | Mã website VNPAY | Cần lấy từ VNPAY |
| `VNPAY_HASH_SECRET` | Khóa bí mật VNPAY | Cần lấy từ VNPAY |
| `VNPAY_RETURN_URL` | Địa chỉ nhận kết quả trả về | `http://localhost:8080/api/vnpay/return` |
| `FRONTEND_URL` | Địa chỉ frontend | `http://localhost:5173` |

**Lưu ý bảo mật:** Không đưa mật khẩu MySQL, JWT secret, VNPAY Hash Secret hoặc thông tin xác thực thật vào Git/README. Hãy thay các giá trị mẫu trong `application.properties` bằng biến môi trường hoặc cấu hình riêng của máy chạy. Nếu thông tin bí mật đã từng được chia sẻ công khai, hãy đổi/thu hồi chúng.

Google Client ID hiện được khai báo trong `application.properties` dưới thuộc tính `app.google.client-id`. Cần cấu hình Client ID của dự án Google Cloud tương ứng với môi trường triển khai và cấu hình đúng domain/localhost được phép trong Google OAuth.

### 6.2. Chạy Backend

Trên Windows, mở terminal tại thư mục `backend`:

```bash
.\mvnw.cmd spring-boot:run
```

Nếu máy đã cài Maven:

```bash
mvn spring-boot:run
```

Backend mặc định chạy tại:

```text
http://localhost:8080
```

Có thể mở dự án bằng IntelliJ IDEA và chạy lớp khởi động `BackendApplication`.

## 7. Cấu hình và chạy Frontend

Mở terminal tại thư mục `frontend`.

Cài đặt các thư viện:

```bash
npm install
```

Chạy môi trường phát triển:

```bash
npm run dev
```

Frontend mặc định chạy tại:

```text
http://localhost:5173
```

Tạo bản build:

```bash
npm run build
```

Kiểm tra mã nguồn bằng Oxlint:

```bash
npm run lint
```

Nếu PowerShell chặn việc chạy script npm, có thể mở Command Prompt (CMD) để chạy lệnh hoặc điều chỉnh Execution Policy phù hợp với chính sách bảo mật trên máy.

## 8. Tài khoản quản trị mặc định

Trong cấu hình hiện tại, `AdminAccountInitializer` tự tạo tài khoản ADMIN khi ứng dụng khởi động nếu email quản trị chưa tồn tại trong cơ sở dữ liệu.

Giá trị mặc định được khai báo trong mã nguồn:

- Email: `admin@lvtt.vn`
- Mật khẩu mặc định: `Admin@123`

Có thể ghi đè bằng biến môi trường/cấu hình Spring:

- `APP_ADMIN_EMAIL`
- `APP_ADMIN_PASSWORD`

**Khuyến nghị:** Đổi mật khẩu ngay sau lần đăng nhập đầu tiên và không sử dụng mật khẩu mặc định khi triển khai thực tế. Tài khoản chỉ được tự tạo nếu email đó chưa tồn tại.

## 9. Thứ tự khởi chạy dự án

1. Khởi động MySQL Server.
2. Tạo cơ sở dữ liệu bằng file `lvtt.sql`.
3. Kiểm tra cấu hình kết nối database trong Backend.
4. Cấu hình Google OAuth và VNPAY nếu cần sử dụng các chức năng tương ứng.
5. Chạy Backend tại cổng `8080`.
6. Cài thư viện và chạy Frontend tại cổng `5173`.
7. Truy cập `http://localhost:5173`.

## 10. Một số lưu ý khi sử dụng

- Backend và Frontend phải cùng sử dụng đúng địa chỉ/cổng đã cấu hình.
- Nếu thay đổi thông tin kết nối MySQL, cập nhật biến môi trường hoặc `application.properties`.
- Chức năng đăng nhập Google cần Client ID hợp lệ và domain được cho phép.
- Chức năng thanh toán VNPAY cần cấu hình đúng `TMN_CODE`, `HASH_SECRET` và URL trả kết quả.
- Khi thử nghiệm IPN/callback từ VNPAY trên máy local, cần một địa chỉ công khai có thể truy cập được (ví dụ tunnel HTTPS) và cấu hình URL tương ứng ở cả hệ thống lẫn VNPAY.
- Không chia sẻ file cấu hình chứa mật khẩu hoặc khóa bí mật.
- File SQL đi kèm là cấu trúc/dữ liệu khởi tạo của phiên bản dự án tại thời điểm đóng gói; nếu mã nguồn thay đổi entity hoặc quan hệ, cần kiểm tra đồng bộ schema trước khi chạy.

## 11. Định hướng triển khai

Trước khi đưa hệ thống lên môi trường thật, cần:
- Thay toàn bộ thông tin xác thực mẫu bằng secret an toàn.
- Cấu hình HTTPS và domain chính thức.
- Cấu hình Google OAuth và VNPAY theo môi trường production.
- Thiết lập sao lưu cơ sở dữ liệu định kỳ.
- Kiểm thử phân quyền, luồng đặt lịch, thanh toán, hoàn tiền và xử lý lỗi.
- Không bật hiển thị thông tin lỗi/SQL nhạy cảm trên môi trường production.

---

**Tên đề tài:** DT01 – Website đặt lịch khám bệnh  
**Backend:** Java Spring Boot  
**Frontend:** React  
**Database:** MySQL
