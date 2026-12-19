import { apiRequest } from '../../api/apiClient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import {
    getPatientAppointments,
    cancelPatientAppointment,
    getPatientAvailableSlots,
    reschedulePatientAppointment
} from '../../api/patientAppointmentApi';

import './PatientAppointments.css';

// ==========================================
// HÀM HỖ TRỢ
// ==========================================

function getToday() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
    ].join('-');
}

function formatDate(value) {
    if (!value) return '--/--/----';

    const [year, month, day] = value.split('-');

    return `${day}/${month}/${year}`;
}

function formatTime(value) {
    return value ? String(value).slice(0, 5) : '--:--';
}

function formatCurrency(value) {
    if (value === null || value === undefined || value === '') {
        return 'Chưa có thông tin';
    }

    return new Intl.NumberFormat('vi-VN').format(Number(value)) + ' đ';
}

function getStatusInfo(status = '') {
    switch (status.toLowerCase()) {
        case 'pending':
            return {
                label: 'Chờ xác nhận',
                className: 'pending'
            };

        case 'awaiting_payment':
            return {
                label: 'Chờ thanh toán',
                className: 'awaiting'
            };

        case 'confirmed':
            return {
                label: 'Đã xác nhận',
                className: 'confirmed'
            };

        case 'completed':
            return {
                label: 'Đã hoàn thành',
                className: 'completed'
            };

        case 'cancelled':
            return {
                label: 'Đã hủy',
                className: 'cancelled'
            };

        case 'rejected':
            return {
                label: 'Bị từ chối',
                className: 'rejected'
            };

        default:
            return {
                label: status || 'Chưa xác định',
                className: 'pending'
            };
    }
}


function getPaymentInfo(status = '') {
    switch (String(status).toLowerCase()) {

        case 'paid':
        case 'success':
        case 'completed':
            return {
                label: 'Đã thanh toán',
                className: 'paid'
            };

        case 'refunded':
            return {
                label: 'Đã hoàn tiền',
                className: 'refunded'
            };

        case 'pending':
            return {
                label: 'Chờ thanh toán',
                className: 'unpaid'
            };

        case 'cancelled':
            return {
                label: 'Đã hủy thanh toán',
                className: 'cancelled'
            };

        case 'expired':
            return {
                label: 'Hết hạn thanh toán',
                className: 'cancelled'
            };

        case 'refund_pending':
            return {
                label: 'Đang chờ hoàn tiền',
                className: 'unpaid'
            };

        case 'not_created':
            return {
                label: 'Chưa tạo thanh toán',
                className: 'unpaid'
            };

        case 'review_required':
            return {
                label: 'Chờ đối soát giao dịch',
                className: 'unpaid'
            };

        case 'paid_late':
            return {
                label: 'Đã thu tiền - cần đối soát',
                className: 'unpaid'
            };

        case 'failed':
            return {
                label: 'Thanh toán thất bại',
                className: 'cancelled'
            };

        default:
            return {
                label: status || 'Chưa cập nhật',
                className: 'unpaid'
            };
    }
}


// ==========================================
// PATIENT APPOINTMENTS
// ==========================================

export default function PatientAppointments() {

    const [appointments, setAppointments] = useState([]);

    const [activeFilter, setActiveFilter] = useState('all');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const [expandedId, setExpandedId] = useState(null);

    // Đổi lịch
    const [rescheduleAppointment, setRescheduleAppointment] =
        useState(null);

    const [availableSlots, setAvailableSlots] = useState([]);
    const [newSlotId, setNewSlotId] = useState('');

    const [loadingAvailableSlots, setLoadingAvailableSlots] =
        useState(false);

    const [savingReschedule, setSavingReschedule] =
        useState(false);

    // đánh giá
    const [reviewAppointment, setReviewAppointment] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewContent, setReviewContent] = useState('');
    const [savingReview, setSavingReview] = useState(false);
    const [reviewError, setReviewError] = useState('');
    const [reviewSuccess, setReviewSuccess] = useState('');

    //chuẩn đoán
    const [medicalRecord, setMedicalRecord] = useState(null);
    const [loadingMedicalRecord, setLoadingMedicalRecord] = useState(false);
    const [medicalRecordError, setMedicalRecordError] = useState('');

    // ======================================
    // LẤY DANH SÁCH LỊCH HẸN
    // ======================================

    const loadAppointments = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const data = await getPatientAppointments();

            setAppointments(
                Array.isArray(data) ? data : []
            );

        } catch (err) {
            setAppointments([]);
            setError(
                err.message || 'Không tải được danh sách lịch hẹn.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAppointments();
    }, [loadAppointments]);

    // ======================================
    // THỐNG KÊ
    // ======================================

    const statistics = useMemo(() => {

        const today = getToday();

        return {
            upcoming: appointments.filter(item =>
                ['pending', 'confirmed', 'awaiting_payment']
                    .includes(item.status?.toLowerCase()) &&
                item.appointmentDate >= today
            ).length,

            completed: appointments.filter(item =>
                item.status?.toLowerCase() === 'completed'
            ).length,

            cancelled: appointments.filter(item =>
                ['cancelled', 'rejected']
                    .includes(item.status?.toLowerCase())
            ).length
        };

    }, [appointments]);

    // ======================================
    // LỌC LỊCH HẸN
    // ======================================

    const filteredAppointments = useMemo(() => {

        const today = getToday();

        let result = [...appointments];

        switch (activeFilter) {

            case 'upcoming':
                result = result.filter(item =>
                    ['pending', 'confirmed', 'awaiting_payment']
                        .includes(item.status?.toLowerCase()) &&
                    item.appointmentDate >= today
                );
                break;

            case 'completed':
                result = result.filter(item =>
                    item.status?.toLowerCase() === 'completed'
                );
                break;

            case 'cancelled':
                result = result.filter(item =>
                    ['cancelled', 'rejected']
                        .includes(item.status?.toLowerCase())
                );
                break;

            default:
                break;
        }

        return result.sort((a, b) => {
            const dateA = `${a.appointmentDate} ${a.startTime}`;
            const dateB = `${b.appointmentDate} ${b.startTime}`;

            return dateB.localeCompare(dateA);
        });

    }, [appointments, activeFilter]);

    // ======================================
    // HỦY LỊCH
    // ======================================

    async function handleCancel(appointment) {

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn hủy lịch ${appointment.bookingCode}?`
        );

        if (!confirmed) return;

        setNotice('');
        setError('');

        try {
            await cancelPatientAppointment(appointment.id);

            setNotice(
                'Hủy lịch khám thành công. Bạn có thể kiểm tra trạng thái thanh toán trong chi tiết lịch hẹn.'
            );

            await loadAppointments();

        } catch (err) {
            setError(
                err.message || 'Không thể hủy lịch khám.'
            );
        }
    }

    // đánh giá
    async function handleSubmitReview() {
        if (!reviewAppointment) return;

        if (reviewRating < 1 || reviewRating > 5) {
            setReviewError('Vui lòng chọn từ 1 đến 5 sao.');
            return;
        }

        setSavingReview(true);
        setReviewError('');

        try {
            await apiRequest(
                `/api/patient/appointments/${reviewAppointment.id}/review`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        rating: reviewRating,
                        content: reviewContent.trim()
                    })
                }
            );

            setReviewAppointment(null);
            setReviewContent('');
            setReviewRating(5);

            setNotice('Đánh giá bác sĩ thành công!');
            await loadAppointments();

        } catch (err) {
            setReviewError(
                err.message || 'Không thể gửi đánh giá.'
            );
        } finally {
            setSavingReview(false);
        }
    }

    async function handleViewMedicalRecord(appointment) {
        setMedicalRecord(null);
        setMedicalRecordError('');
        setLoadingMedicalRecord(true);

        try {
            const data = await apiRequest(
                `/api/patient/appointments/${appointment.id}/medical-record`
            );

            setMedicalRecord(data);

        } catch (err) {
            setMedicalRecordError(
                err.message || 'Không thể tải kết quả chẩn đoán.'
            );
        } finally {
            setLoadingMedicalRecord(false);
        }
    }

    // ======================================
    // MỞ CHỨC NĂNG ĐỔI LỊCH
    // ======================================

    async function openReschedule(item) {

        setRescheduleAppointment(item);
        setAvailableSlots([]);
        setNewSlotId('');
        setNotice('');
        setError('');

        setLoadingAvailableSlots(true);

        try {
            const data = await getPatientAvailableSlots(item.id);

            const list = Array.isArray(data) ? data : [];

            setAvailableSlots(list);

        } catch (err) {
            setError(
                err.message || 'Không tải được khung giờ có thể đổi.'
            );
        } finally {
            setLoadingAvailableSlots(false);
        }
    }

    // ======================================
    // XÁC NHẬN ĐỔI LỊCH
    // ======================================

    async function handleReschedule() {

        if (!newSlotId) {
            setError('Vui lòng chọn khung giờ mới.');
            return;
        }

        setSavingReschedule(true);
        setError('');
        setNotice('');

        try {
            await reschedulePatientAppointment(
                rescheduleAppointment.id,
                Number(newSlotId)
            );

            setNotice('Đổi lịch khám thành công.');

            setRescheduleAppointment(null);
            setAvailableSlots([]);
            setNewSlotId('');

            await loadAppointments();

        } catch (err) {
            setError(
                err.message || 'Không thể đổi lịch khám.'
            );
        } finally {
            setSavingReschedule(false);
        }
    }

    // ======================================
    // ĐÓNG ĐỔI LỊCH
    // ======================================

    function closeReschedule() {
        setRescheduleAppointment(null);
        setAvailableSlots([]);
        setNewSlotId('');
        setError('');
    }

    // ======================================
    // GIAO DIỆN
    // ======================================

    return (
        <div className="patient-appointments">

            {/* HERO */}

            <section className="appointments-hero">
                <div className="patient-container">

                    <span>DT01 CLINIC / LỊCH HẸN</span>

                    <h1>Lịch hẹn của tôi</h1>

                    <p>
                        Theo dõi lịch khám, thông tin bác sĩ,
                        trạng thái thanh toán và quản lý các lịch hẹn
                        của bạn và gia đình.
                    </p>

                </div>
            </section>

            <section className="patient-container appointments-content">

                {/* THÔNG BÁO */}

                {notice && (
                    <div className="appointments-notice">
                        <span className="material-symbols-outlined">
                            check_circle
                        </span>
                        {notice}
                        <button onClick={() => setNotice('')}>
                            ×
                        </button>
                    </div>
                )}

                {error && (
                    <div className="appointments-error">
                        <span className="material-symbols-outlined">
                            error
                        </span>
                        {error}
                        <button onClick={() => setError('')}>
                            ×
                        </button>
                    </div>
                )}

                {/* THỐNG KÊ */}

                <div className="appointment-stat-grid">

                    <div className="appointment-stat-card">
                        <span className="material-symbols-outlined">
                            calendar_month
                        </span>

                        <div>
                            <strong>{statistics.upcoming}</strong>
                            <small>Lịch sắp tới</small>
                        </div>
                    </div>

                    <div className="appointment-stat-card">
                        <span className="material-symbols-outlined">
                            task_alt
                        </span>

                        <div>
                            <strong>{statistics.completed}</strong>
                            <small>Đã hoàn thành</small>
                        </div>
                    </div>

                    <div className="appointment-stat-card">
                        <span className="material-symbols-outlined">
                            event_busy
                        </span>

                        <div>
                            <strong>{statistics.cancelled}</strong>
                            <small>Đã hủy / từ chối</small>
                        </div>
                    </div>

                </div>

                {/* HEADING */}

                <div className="appointments-heading">

                    <div>
                        <h2>Danh sách lịch khám</h2>

                        <p>
                            Có {appointments.length} lịch hẹn trong hệ thống.
                        </p>
                    </div>

                </div>

                {/* BỘ LỌC */}

                <div className="appointment-tabs">

                    <button
                        className={activeFilter === 'all' ? 'active' : ''}
                        onClick={() => setActiveFilter('all')}
                    >
                        Tất cả
                        <span>{appointments.length}</span>
                    </button>

                    <button
                        className={activeFilter === 'upcoming' ? 'active' : ''}
                        onClick={() => setActiveFilter('upcoming')}
                    >
                        Sắp tới
                        <span>{statistics.upcoming}</span>
                    </button>

                    <button
                        className={activeFilter === 'completed' ? 'active' : ''}
                        onClick={() => setActiveFilter('completed')}
                    >
                        Đã hoàn thành
                        <span>{statistics.completed}</span>
                    </button>

                    <button
                        className={activeFilter === 'cancelled' ? 'active' : ''}
                        onClick={() => setActiveFilter('cancelled')}
                    >
                        Đã hủy
                        <span>{statistics.cancelled}</span>
                    </button>

                </div>

                {/* DANH SÁCH */}

                {loading ? (

                    <div className="appointments-empty">
                        <span className="material-symbols-outlined">
                            progress_activity
                        </span>

                        Đang tải lịch hẹn...
                    </div>

                ) : filteredAppointments.length === 0 ? (

                    <div className="appointments-empty">

                        <span className="material-symbols-outlined">
                            event_busy
                        </span>

                        <h3>Không có lịch hẹn</h3>

                        <p>
                            Bạn chưa có lịch hẹn thuộc danh mục này.
                        </p>

                        <Link
                            to="/doctors"
                            className="new-appointment-button"
                        >
                            Tìm bác sĩ
                        </Link>

                    </div>

                ) : (

                    <div className="appointment-list">

                        {filteredAppointments.map(item => {

                            const status = getStatusInfo(item.status);
                            const payment = getPaymentInfo(item.paymentStatus);

                            const expanded = expandedId === item.id;

                            return (

                                <article
                                    className="appointment-item"
                                    key={item.id}
                                >

                                    {/* HEADER CARD */}

                                    <div className="appointment-card-header">

                                        <div>
                                            <span className="appointment-code">
                                                MÃ LỊCH: {item.bookingCode}
                                            </span>

                                            <h3>{item.doctorName}</h3>

                                            <span className="appointment-specialty">
                                                {item.specialtyName}
                                            </span>
                                        </div>

                                        <span className={`appointment-status ${status.className}`}>
                                            {status.label}
                                        </span>

                                    </div>

                                    {/* MAIN CONTENT */}

                                    <div className="appointment-card-body">

                                        <div className="appointment-person">
                                            <span className="material-symbols-outlined">
                                                person
                                            </span>

                                            <div>
                                                <small>Người khám</small>
                                                <strong>{item.patientName}</strong>
                                            </div>
                                        </div>

                                        <div className="appointment-date">
                                            <span className="material-symbols-outlined">
                                                calendar_month
                                            </span>

                                            <div>
                                                <small>Ngày khám</small>
                                                <strong>
                                                    {formatDate(item.appointmentDate)}
                                                </strong>
                                            </div>
                                        </div>

                                        <div className="appointment-time">
                                            <span className="material-symbols-outlined">
                                                schedule
                                            </span>

                                            <div>
                                                <small>Thời gian</small>
                                                <strong>
                                                    {formatTime(item.startTime)}
                                                    {' - '}
                                                    {formatTime(item.endTime)}
                                                </strong>
                                            </div>
                                        </div>

                                        <div className="appointment-cost">
                                            <small>Chi phí khám</small>

                                            <strong>
                                                {formatCurrency(item.amount)}
                                            </strong>
                                        </div>

                                    </div>

                                    {/* PAYMENT STATUS */}

                                    <div className="appointment-payment">
                                        <span>
                                            Thanh toán:
                                        </span>

                                        <strong className={`payment-status ${payment.className}`}>
                                            {payment.label}
                                        </strong>
                                    </div>

                                    {/* DETAIL */}

                                    {expanded && (

                                        <div className="appointment-detail">

                                            <h4>Thông tin chi tiết</h4>

                                            <div className="appointment-detail-grid">

                                                <div>
                                                    <small>Số điện thoại</small>
                                                    <strong>
                                                        {item.patientPhone || 'Chưa cập nhật'}
                                                    </strong>
                                                </div>

                                                <div>
                                                    <small>Chuyên khoa</small>
                                                    <strong>{item.specialtyName}</strong>
                                                </div>

                                                <div>
                                                    <small>Giờ kết thúc</small>
                                                    <strong>{formatTime(item.endTime)}</strong>
                                                </div>

                                                <div>
                                                    <small>Phương thức thanh toán</small>
                                                    <strong>
                                                        {item.paymentMethod || 'Chưa cập nhật'}
                                                    </strong>
                                                </div>

                                            </div>

                                            <div className="appointment-reason">
                                                <small>Lý do khám</small>

                                                <p>
                                                    {item.reason || 'Không có nội dung.'}
                                                </p>
                                            </div>

                                            {item.paymentUrl &&
                                                item.paymentStatus?.toLowerCase() === 'pending' && (
                                                    <a
                                                        href={item.paymentUrl}
                                                        className="appointment-payment-link"
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        Tiếp tục thanh toán
                                                        <span className="material-symbols-outlined">
                                                            open_in_new
                                                        </span>
                                                    </a>
                                                )}

                                            {item.paymentStatus?.toLowerCase() === 'refund_pending' && (
                                                <div className="appointment-refund-note">
                                                    Khoản thanh toán đang chờ xử lý hoàn tiền.
                                                </div>
                                            )}

                                        </div>

                                    )}

                                    {/* ACTIONS */}

                                    <div className="appointment-actions">

                                        <button
                                            type="button"
                                            className="detail-action"
                                            onClick={() =>
                                                setExpandedId(
                                                    expanded ? null : item.id
                                                )
                                            }
                                        >
                                            <span className="material-symbols-outlined">
                                                visibility
                                            </span>

                                            {expanded
                                                ? 'Thu gọn'
                                                : 'Chi tiết'}
                                        </button>

                                        {item.status?.toLowerCase() === 'completed' &&
                                            !item.reviewed && (
                                                <button
                                                    type="button"
                                                    className="review-action"
                                                    onClick={() => {
                                                        setReviewAppointment(item);
                                                        setReviewRating(5);
                                                        setReviewContent('');
                                                        setReviewError('');
                                                    }}
                                                >
                                                    <span className="material-symbols-outlined">
                                                        star
                                                    </span>
                                                    Đánh giá bác sĩ
                                                </button>
                                            )}
                                        {item.status?.toLowerCase() === 'completed' &&
                                            item.hasMedicalRecord && (
                                                <button
                                                    type="button"
                                                    className="diagnosis-action"
                                                    onClick={() => handleViewMedicalRecord(item)}
                                                >
                                                    <span className="material-symbols-outlined">
                                                        medical_information
                                                    </span>
                                                    Xem chẩn đoán
                                                </button>
                                            )}

                                        {item.canReschedule && (
                                            <button
                                                type="button"
                                                className="reschedule-action"
                                                onClick={() =>
                                                    openReschedule(item)
                                                }
                                            >
                                                <span className="material-symbols-outlined">
                                                    edit_calendar
                                                </span>

                                                Đổi lịch
                                            </button>
                                        )}

                                        {item.canCancel && (
                                            <button
                                                type="button"
                                                className="cancel-action"
                                                onClick={() =>
                                                    handleCancel(item)
                                                }
                                            >
                                                <span className="material-symbols-outlined">
                                                    cancel
                                                </span>

                                                Hủy lịch
                                            </button>
                                        )}

                                    </div>

                                    {/* RESCHEDULE PANEL */}

                                    {rescheduleAppointment?.id === item.id && (

                                        <div className="reschedule-panel">

                                            <div className="reschedule-heading">
                                                <div>
                                                    <h4>Đổi khung giờ khám</h4>

                                                    <p>
                                                        Chỉ được đổi sang lịch trống
                                                        của cùng bác sĩ.
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={closeReschedule}
                                                >
                                                    ×
                                                </button>
                                            </div>

                                            {loadingAvailableSlots ? (

                                                <p>
                                                    Đang tải các khung giờ...
                                                </p>

                                            ) : availableSlots.length === 0 ? (

                                                <p>
                                                    Hiện không có khung giờ phù hợp.
                                                </p>

                                            ) : (

                                                <>

                                                    <label>
                                                        Chọn ngày và giờ mới

                                                        <select
                                                            value={newSlotId}
                                                            onChange={e =>
                                                                setNewSlotId(e.target.value)
                                                            }
                                                        >
                                                            <option value="">
                                                                Chọn khung giờ
                                                            </option>

                                                            {availableSlots.map(slot => (
                                                                <option
                                                                    key={slot.slotId}
                                                                    value={slot.slotId}
                                                                >
                                                                    {formatDate(slot.appointmentDate)}
                                                                    {' · '}
                                                                    {formatTime(slot.startTime)}
                                                                    {' - '}
                                                                    {formatTime(slot.endTime)}
                                                                </option>
                                                            ))}

                                                        </select>
                                                    </label>

                                                    <button
                                                        type="button"
                                                        className="confirm-reschedule"
                                                        disabled={
                                                            !newSlotId ||
                                                            savingReschedule
                                                        }
                                                        onClick={handleReschedule}
                                                    >
                                                        {savingReschedule
                                                            ? 'Đang cập nhật...'
                                                            : 'Xác nhận đổi lịch'}
                                                    </button>

                                                </>

                                            )}

                                        </div>

                                    )}

                                </article>

                            );
                        })}

                    </div>

                )}

            </section>

            {/* MODAL ĐÁNH GIÁ BÁC SĨ */}
            {reviewAppointment && (
                <div className="review-modal-overlay">
                    <div className="review-modal">
                        <div className="review-modal-header">
                            <div>
                                <h3>Đánh giá bác sĩ</h3>
                                <p>{reviewAppointment.doctorName}</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setReviewAppointment(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="review-modal-body">
                            <label>Chất lượng buổi khám</label>

                            <div className="review-rating">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={star <= reviewRating ? 'active' : ''}
                                        onClick={() => setReviewRating(star)}
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>

                            <p className="review-rating-label">
                                {reviewRating}/5 sao
                            </p>

                            <label htmlFor="review-content">
                                Nội dung đánh giá
                            </label>

                            <textarea
                                id="review-content"
                                value={reviewContent}
                                onChange={e => setReviewContent(e.target.value)}
                                placeholder="Chia sẻ trải nghiệm của bạn về bác sĩ..."
                                maxLength={2000}
                                rows={5}
                            />

                            <small>
                                {reviewContent.length}/2000 ký tự
                            </small>

                            {reviewError && (
                                <div className="review-error">
                                    {reviewError}
                                </div>
                            )}

                            <div className="review-modal-actions">
                                <button
                                    type="button"
                                    className="review-cancel"
                                    onClick={() => setReviewAppointment(null)}
                                    disabled={savingReview}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="button"
                                    className="review-submit"
                                    onClick={handleSubmitReview}
                                    disabled={savingReview}
                                >
                                    {savingReview
                                        ? 'Đang gửi...'
                                        : 'Gửi đánh giá'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* MODAL XEM CHẨN ĐOÁN */}

            {(loadingMedicalRecord || medicalRecord || medicalRecordError) && (
                <div
                    className="diagnosis-modal-overlay"
                    onClick={() => {
                        if (!loadingMedicalRecord) {
                            setMedicalRecord(null);
                            setMedicalRecordError('');
                        }
                    }}
                >
                    <div
                        className="diagnosis-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="diagnosis-modal-header">
                            <div>
                                <span className="material-symbols-outlined">
                                    medical_information
                                </span>
                                <div>
                                    <h3>Kết quả khám bệnh</h3>
                                    <p>Thông tin chẩn đoán từ bác sĩ</p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setMedicalRecord(null);
                                    setMedicalRecordError('');
                                }}
                                disabled={loadingMedicalRecord}
                            >
                                ×
                            </button>
                        </div>

                        <div className="diagnosis-modal-body">

                            {loadingMedicalRecord ? (
                                <div className="diagnosis-loading">
                                    Đang tải kết quả khám bệnh...
                                </div>
                            ) : medicalRecordError ? (
                                <div className="diagnosis-error">
                                    {medicalRecordError}
                                </div>
                            ) : medicalRecord && (
                                <>
                                    <div className="diagnosis-info">
                                        <div>
                                            <small>Mã lịch khám</small>
                                            <strong>{medicalRecord.bookingCode}</strong>
                                        </div>

                                        <div>
                                            <small>Bệnh nhân</small>
                                            <strong>{medicalRecord.patientName}</strong>
                                        </div>

                                        <div>
                                            <small>Ngày khám</small>
                                            <strong>
                                                {formatDate(medicalRecord.appointmentDate)}
                                            </strong>
                                        </div>

                                        <div>
                                            <small>Giờ khám</small>
                                            <strong>
                                                {formatTime(medicalRecord.startTime)}
                                                {' - '}
                                                {formatTime(medicalRecord.endTime)}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="diagnosis-content">
                                        <h4>
                                            <span className="material-symbols-outlined">
                                                clinical_notes
                                            </span>
                                            Triệu chứng
                                        </h4>

                                        <p>
                                            {medicalRecord.symptoms ||
                                                'Không có thông tin.'}
                                        </p>
                                    </div>

                                    <div className="diagnosis-content highlight">
                                        <h4>
                                            <span className="material-symbols-outlined">
                                                diagnosis
                                            </span>
                                            Chẩn đoán của bác sĩ
                                        </h4>

                                        <p>
                                            {medicalRecord.diagnosis ||
                                                'Chưa có thông tin chẩn đoán.'}
                                        </p>
                                    </div>

                                    <div className="diagnosis-content">
                                        <h4>
                                            <span className="material-symbols-outlined">
                                                medication
                                            </span>
                                            Đơn thuốc
                                        </h4>

                                        <p>
                                            {medicalRecord.prescription ||
                                                'Không có đơn thuốc.'}
                                        </p>
                                    </div>

                                    <div className="diagnosis-content">
                                        <h4>
                                            <span className="material-symbols-outlined">
                                                notes
                                            </span>
                                            Lời dặn của bác sĩ
                                        </h4>

                                        <p>
                                            {medicalRecord.note ||
                                                'Không có ghi chú.'}
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="diagnosis-modal-footer">
                            <button
                                type="button"
                                onClick={() => {
                                    setMedicalRecord(null);
                                    setMedicalRecordError('');
                                }}
                                disabled={loadingMedicalRecord}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
