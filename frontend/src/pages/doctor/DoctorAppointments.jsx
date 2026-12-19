import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../api/apiClient';
import './DoctorAppointments.css';

function toArray(result) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.content)) return result.content;
    return [];
}

function formatDate(value) {
    if (!value) return '--';

    const parts = String(value).split('-');

    return parts.length === 3
        ? `${parts[2]}/${parts[1]}/${parts[0]}`
        : value;
}

function formatTime(value) {
    return value ? String(value).slice(0, 5) : '--';
}

function statusLabel(status) {
    switch (String(status || '').toLowerCase()) {
        case 'pending':
            return 'Chờ xử lý';
        case 'confirmed':
            return 'Đã xác nhận';
        case 'rejected':
            return 'Đã từ chối';
        case 'cancelled':
            return 'Đã hủy';
        case 'completed':
            return 'Đã khám';
        default:
            return status || 'Không xác định';
    }
}

function getToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export default function DoctorAppointments() {
    const [appointments, setAppointments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [savingId, setSavingId] = useState(null);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [keyword, setKeyword] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [showAllAppointments, setShowAllAppointments] = useState(false);

    const [selectedAppointment, setSelectedAppointment] = useState(null);

    const [recordAppointment, setRecordAppointment] = useState(null);
    const [recordForm, setRecordForm] = useState({
        symptoms: '',
        diagnosis: '',
        prescription: '',
        note: ''
    });
    const [savingRecord, setSavingRecord] = useState(false);

    async function loadAppointments(date = dateFilter || getToday()) {
        setLoading(true);
        setError('');

        try {
            const result = await apiRequest(
                `/api/doctor/appointments?date=${encodeURIComponent(date)}`
            );

            setAppointments(
                toArray(result).map(item => ({
                    ...item,
                    patientPhone: item.phone,
                    appointmentDate: item.date,
                    startTime: item.start,
                    endTime: item.end
                }))
            );

        } catch (err) {
            setError(
                err.message || 'Không thể tải danh sách lịch khám.'
            );
            setAppointments([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadAppointments(dateFilter || getToday());
    }, [dateFilter]);

    // =================================
    // CẬP NHẬT TRẠNG THÁI LỊCH KHÁM
    // =================================

    async function updateAppointmentStatus(appointment, newStatus) {
        const currentStatus = String(
            appointment.status || ''
        ).toLowerCase();

        // Kiểm tra chuyển trạng thái ở giao diện.
        // Backend vẫn phải kiểm tra lại các quy tắc này.
        const validTransition =
            (currentStatus === 'pending' &&
                ['confirmed', 'rejected'].includes(newStatus)) ||
            (currentStatus === 'confirmed' &&
                newStatus === 'completed');

        if (!validTransition) {
            setError('Không thể thực hiện thao tác với trạng thái hiện tại.');
            return;
        }

        const actionLabels = {
            confirmed: 'xác nhận',
            rejected: 'từ chối',
            completed: 'hoàn thành'
        };

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn ${actionLabels[newStatus]} lịch khám ${appointment.bookingCode || `#${appointment.id}`
            }?`
        );

        if (!confirmed) return;

        setSavingId(appointment.id);
        setError('');
        setSuccess('');

        try {
            const result = await apiRequest(
                `/api/doctor/appointments/${appointment.id}/status`,
                {
                    method: 'PATCH',
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            setSuccess(
                result?.message ||
                'Cập nhật trạng thái lịch khám thành công.'
            );

            setSelectedAppointment(null);

            await loadAppointments();

            if (newStatus === 'confirmed') {
                // Mở form tạo hồ sơ ngay sau khi xác nhận thành công
                setSelectedAppointment(null);

                setRecordForm({
                    symptoms: '',
                    diagnosis: '',
                    prescription: '',
                    note: ''
                });

                setRecordAppointment({
                    ...appointment,
                    status: 'confirmed'
                });
            } else {
                setSelectedAppointment(null);
            }

        } catch (err) {
            setError(
                err.message ||
                'Không thể cập nhật trạng thái lịch khám.'
            );
        } finally {
            setSavingId(null);
        }
    }

    // Thay đổi nội dung form hồ sơ
    function handleRecordChange(event) {
        const { name, value } = event.target;

        setRecordForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Lưu hồ sơ khám bệnh
    async function handleSaveMedicalRecord(event) {
        event.preventDefault();

        if (!recordAppointment) return;

        if (!recordForm.diagnosis.trim()) {
            setError('Vui lòng nhập chẩn đoán.');
            return;
        }

        setSavingRecord(true);
        setError('');
        setSuccess('');

        try {
            await apiRequest(
                `/api/doctor/appointments/${recordAppointment.id}/medical-record`,
                {
                    method: 'PUT',
                    body: JSON.stringify(recordForm)
                }
            );

            setSuccess('Xác nhận lịch khám và lưu hồ sơ khám bệnh thành công.');

            setRecordAppointment(null);

            await loadAppointments();
        } catch (err) {
            setError(err.message || 'Không thể lưu hồ sơ khám bệnh.');
        } finally {
            setSavingRecord(false);
        }
    }

    const filteredAppointments = useMemo(() => {
        const search = keyword.trim().toLowerCase();
        const selectedDate = dateFilter || getToday();

        return appointments.filter(item => {
            const matchesKeyword =
                !search ||
                String(item.bookingCode || '').toLowerCase().includes(search) ||
                String(item.patientName || '').toLowerCase().includes(search) ||
                String(item.patientPhone || '').toLowerCase().includes(search);

            // Mặc định chỉ xem lịch hôm nay hoặc ngày đã chọn.
            // Khi bật xem tất cả, không giới hạn ngày.
            const matchesDate =
                showAllAppointments ||
                String(item.appointmentDate || '') === selectedDate;

            return matchesKeyword && matchesDate;
        });
    }, [appointments, keyword, dateFilter, showAllAppointments]);

    // =================================
    // THỐNG KÊ
    // =================================

    const todayCount = appointments.filter(
        item => item.appointmentDate === getToday()
    ).length;

    const pendingCount = appointments.filter(
        item =>
            String(item.status || '').toLowerCase() === 'pending'
    ).length;

    const confirmedCount = appointments.filter(
        item =>
            String(item.status || '').toLowerCase() === 'confirmed'
    ).length;

    const completedCount = appointments.filter(
        item =>
            String(item.status || '').toLowerCase() === 'completed'
    ).length;

    // =================================
    // GIAO DIỆN
    // =================================

    return (
        <div className="doctor-appointments-page">

            {/* Tiêu đề trang */}
            <div className="doctor-appointments-heading">
                <div>
                    <h1>Lịch khám của tôi</h1>
                    <p>
                        Theo dõi và xử lý lịch hẹn được phân công cho bạn.
                    </p>
                </div>
            </div>

            {/* Thông báo */}
            {error && (
                <div className="doctor-appointment-message error">
                    {error}
                </div>
            )}

            {success && (
                <div className="doctor-appointment-message success">
                    {success}
                </div>
            )}

            {/* Thống kê */}
            <div className="doctor-appointment-summary">

                <article className="doctor-appointment-stat">
                    <div className="doctor-appointment-stat-icon blue">
                        ▣
                    </div>

                    <div>
                        <span>Lịch khám hôm nay</span>
                        <strong>{todayCount}</strong>
                    </div>
                </article>

                <article className="doctor-appointment-stat">
                    <div className="doctor-appointment-stat-icon orange">
                        ◷
                    </div>

                    <div>
                        <span>Chờ xử lý</span>
                        <strong>{pendingCount}</strong>
                    </div>
                </article>

                <article className="doctor-appointment-stat">
                    <div className="doctor-appointment-stat-icon green">
                        ✓
                    </div>

                    <div>
                        <span>Đã xác nhận</span>
                        <strong>{confirmedCount}</strong>
                    </div>
                </article>

                <article className="doctor-appointment-stat">
                    <div className="doctor-appointment-stat-icon purple">
                        ✚
                    </div>

                    <div>
                        <span>Đã hoàn thành</span>
                        <strong>{completedCount}</strong>
                    </div>
                </article>
            </div>

            {/* Bộ lọc */}
            <section className="doctor-appointment-filter">

                <input
                    type="text"
                    placeholder="Tìm theo mã lịch, tên hoặc số điện thoại bệnh nhân..."
                    value={keyword}
                    onChange={event =>
                        setKeyword(event.target.value)
                    }
                />

                <input
                    type="date"
                    aria-label="Lọc theo ngày khám"
                    value={dateFilter}
                    onChange={event =>
                        setDateFilter(event.target.value)
                    }
                />

                <label className="doctor-appointment-all-filter">
                    <input
                        type="checkbox"
                        checked={showAllAppointments}
                        onChange={event =>
                            setShowAllAppointments(event.target.checked)
                        }
                    />
                    <span>Xem tất cả lịch hẹn</span>
                </label>
            </section>

            {/* Danh sách lịch khám */}
            <section className="doctor-appointment-table-panel">

                <div className="doctor-appointment-table-heading">
                    <div>
                        <h2>Danh sách lịch hẹn</h2>
                        <p>
                            Có {filteredAppointments.length} lịch hẹn phù hợp.
                        </p>
                    </div>
                </div>

                <div className="doctor-appointment-table-scroll">
                    <table className="doctor-appointment-table">

                        <thead>
                            <tr>
                                <th>Mã lịch</th>
                                <th>Bệnh nhân</th>
                                <th>Ngày khám</th>
                                <th>Giờ khám</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="doctor-appointment-empty"
                                    >
                                        Đang tải danh sách lịch khám...
                                    </td>
                                </tr>
                            ) : filteredAppointments.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="doctor-appointment-empty"
                                    >
                                        Không tìm thấy lịch khám.
                                    </td>
                                </tr>
                            ) : (
                                filteredAppointments.map(item => {
                                    const status = String(
                                        item.status || ''
                                    ).toLowerCase();

                                    return (
                                        <tr key={item.id}>

                                            <td className="doctor-appointment-code">
                                                {item.bookingCode || `#${item.id}`}
                                            </td>

                                            <td>
                                                <div className="doctor-appointment-patient">
                                                    <strong>
                                                        {item.patientName || '--'}
                                                    </strong>

                                                    <small>
                                                        {item.patientPhone || '--'}
                                                    </small>
                                                </div>
                                            </td>

                                            <td>
                                                {formatDate(item.appointmentDate)}
                                            </td>

                                            <td>
                                                {formatTime(item.startTime)}
                                                {' - '}
                                                {formatTime(item.endTime)}
                                            </td>

                                            <td>
                                                <span
                                                    className={`doctor-appointment-status ${status}`}
                                                >
                                                    {statusLabel(status)}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="doctor-appointment-detail-button"
                                                    onClick={() =>
                                                        setSelectedAppointment(item)
                                                    }
                                                >
                                                    Xem chi tiết
                                                </button>
                                            </td>

                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="doctor-appointment-result-count">
                    Hiển thị {filteredAppointments.length} / {appointments.length} lịch hẹn
                </div>
            </section>

            {/* =================================
                MODAL CHI TIẾT LỊCH KHÁM
            ================================= */}

            {selectedAppointment && (
                <div
                    className="doctor-appointment-overlay"
                    onClick={() => setSelectedAppointment(null)}
                >
                    <div
                        className="doctor-appointment-modal"
                        onClick={event => event.stopPropagation()}
                    >

                        <div className="doctor-appointment-modal-header">
                            <div>
                                <h2>Chi tiết lịch khám</h2>

                                <p>
                                    Mã lịch: {
                                        selectedAppointment.bookingCode ||
                                        selectedAppointment.id
                                    }
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedAppointment(null)}
                                disabled={savingId !== null}
                            >
                                ×
                            </button>
                        </div>

                        <div className="doctor-appointment-detail-grid">

                            <div>
                                <span>Họ tên bệnh nhân</span>
                                <strong>
                                    {selectedAppointment.patientName || '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Số điện thoại</span>
                                <strong>
                                    {selectedAppointment.patientPhone || '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Ngày khám</span>
                                <strong>
                                    {formatDate(
                                        selectedAppointment.appointmentDate
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Thời gian</span>
                                <strong>
                                    {formatTime(selectedAppointment.startTime)}
                                    {' - '}
                                    {formatTime(selectedAppointment.endTime)}
                                </strong>
                            </div>

                            <div>
                                <span>Trạng thái</span>
                                <strong>
                                    {statusLabel(selectedAppointment.status)}
                                </strong>
                            </div>

                            <div className="doctor-appointment-reason">
                                <span>Lý do khám</span>
                                <p>
                                    {selectedAppointment.reason ||
                                        'Bệnh nhân chưa cung cấp lý do khám.'}
                                </p>
                            </div>
                        </div>

                        {/* Các nút xử lý theo trạng thái */}
                        <div className="doctor-appointment-modal-actions">

                            {String(
                                selectedAppointment.status || ''
                            ).toLowerCase() === 'pending' && (
                                    <>
                                        <button
                                            type="button"
                                            className="doctor-appointment-reject"
                                            onClick={() =>
                                                updateAppointmentStatus(
                                                    selectedAppointment,
                                                    'rejected'
                                                )
                                            }
                                            disabled={savingId !== null}
                                        >
                                            Từ chối
                                        </button>

                                        <button
                                            type="button"
                                            className="doctor-appointment-confirm"
                                            onClick={() =>
                                                updateAppointmentStatus(
                                                    selectedAppointment,
                                                    'confirmed'
                                                )
                                            }
                                            disabled={savingId !== null}
                                        >
                                            {savingId === selectedAppointment.id
                                                ? 'Đang xử lý...'
                                                : 'Xác nhận lịch khám'}
                                        </button>
                                    </>
                                )}

                            {String(
                                selectedAppointment.status || ''
                            ).toLowerCase() === 'confirmed' && (
                                    <button
                                        type="button"
                                        className="doctor-appointment-complete"
                                        onClick={() =>
                                            updateAppointmentStatus(
                                                selectedAppointment,
                                                'completed'
                                            )
                                        }
                                        disabled={savingId !== null}
                                    >
                                        {savingId === selectedAppointment.id
                                            ? 'Đang xử lý...'
                                            : 'Hoàn thành khám'}
                                    </button>
                                )}

                            <button
                                type="button"
                                className="doctor-appointment-close"
                                onClick={() =>
                                    setSelectedAppointment(null)
                                }
                                disabled={savingId !== null}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* FORM TẠO HỒ SƠ KHÁM BỆNH */}
            {recordAppointment && (
                <div className="doctor-record-overlay">
                    <div
                        className="doctor-record-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="doctor-record-modal-heading">
                            <div>
                                <h2>Tạo hồ sơ khám bệnh</h2>
                                <p>
                                    {recordAppointment.patientName || '--'}
                                    {' · '}
                                    {recordAppointment.bookingCode || `#${recordAppointment.id}`}
                                </p>
                            </div>

                            <span className="doctor-record-confirmed">
                                ✓ Đã xác nhận
                            </span>
                        </div>

                        <div className="doctor-record-patient-info">
                            <div>
                                <span>Ngày khám</span>
                                <strong>
                                    {formatDate(recordAppointment.appointmentDate)}
                                </strong>
                            </div>

                            <div>
                                <span>Giờ khám</span>
                                <strong>
                                    {formatTime(recordAppointment.startTime)}
                                    {' - '}
                                    {formatTime(recordAppointment.endTime)}
                                </strong>
                            </div>

                            <div>
                                <span>Số điện thoại</span>
                                <strong>
                                    {recordAppointment.patientPhone || '--'}
                                </strong>
                            </div>

                            <div>
                                <span>Lý do khám</span>
                                <strong>
                                    {recordAppointment.reason || 'Chưa cung cấp'}
                                </strong>
                            </div>
                        </div>

                        <form onSubmit={handleSaveMedicalRecord}>
                            <label>
                                Triệu chứng
                                <textarea
                                    name="symptoms"
                                    value={recordForm.symptoms}
                                    onChange={handleRecordChange}
                                    placeholder="Nhập triệu chứng bệnh nhân..."
                                    rows={3}
                                />
                            </label>

                            <label>
                                Chẩn đoán *
                                <textarea
                                    name="diagnosis"
                                    value={recordForm.diagnosis}
                                    onChange={handleRecordChange}
                                    placeholder="Nhập kết quả chẩn đoán..."
                                    rows={3}
                                    required
                                />
                            </label>

                            <label>
                                Đơn thuốc
                                <textarea
                                    name="prescription"
                                    value={recordForm.prescription}
                                    onChange={handleRecordChange}
                                    placeholder="Nhập tên thuốc, liều dùng và cách sử dụng..."
                                    rows={4}
                                />
                            </label>

                            <label>
                                Ghi chú / Lời dặn
                                <textarea
                                    name="note"
                                    value={recordForm.note}
                                    onChange={handleRecordChange}
                                    placeholder="Nhập lời dặn và hướng dẫn tái khám..."
                                    rows={3}
                                />
                            </label>

                            <div className="doctor-record-modal-actions">
                                <button
                                    type="button"
                                    className="secondary"
                                    disabled={savingRecord}
                                    onClick={() => setRecordAppointment(null)}
                                >
                                    Để sau
                                </button>

                                <button
                                    type="submit"
                                    className="primary"
                                    disabled={savingRecord}
                                >
                                    {savingRecord ? 'Đang lưu...' : 'Lưu hồ sơ khám bệnh'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}