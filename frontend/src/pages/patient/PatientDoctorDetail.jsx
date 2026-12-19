
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { resolveMediaUrl } from '../../api/apiClient';

import {
    getPublicDoctors,
    getPublicDoctorSlots,
    getPublicDoctorReviews
} from '../../api/publicApi';

import './PatientCatalog.css';

function getToday() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
    ].join('-');
}

function formatCurrency(value) {
    if (value === null || value === undefined || value === '') {
        return 'Liên hệ';
    }

    return new Intl.NumberFormat('vi-VN')
        .format(Number(value)) + ' đ';
}

function formatTime(value) {
    return value ? String(value).slice(0, 5) : '--:--';
}
function formatReviewDate(value) {
    if (!value) return 'Chưa rõ ngày';

    let date;

    if (Array.isArray(value)) {
        const [year, month, day, hour = 0, minute = 0] = value;

        date = new Date(
            year,
            month - 1,
            day,
            hour,
            minute
        );
    } else {
        date = new Date(value);
    }

    if (Number.isNaN(date.getTime())) {
        return 'Chưa rõ ngày';
    }

    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(date);
}

export default function PatientDoctorDetail() {

    const { doctorId } = useParams();
    const navigate = useNavigate();

    const [doctor, setDoctor] = useState(null);
    const [slots, setSlots] = useState([]);
    const [reviews, setReviews] = useState([]);

    const [selectedDate, setSelectedDate] = useState(getToday());
    const [selectedSlot, setSelectedSlot] = useState(null);

    const [loadingDoctor, setLoadingDoctor] = useState(true);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [loadingReviews, setLoadingReviews] = useState(true);

    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [reviewsError, setReviewsError] = useState('');

    // Lấy thông tin bác sĩ
    useEffect(() => {
        let cancelled = false;

        setLoadingDoctor(true);
        setError('');

        getPublicDoctors()
            .then(data => {
                if (cancelled) return;

                const list = Array.isArray(data) ? data : [];

                const found = list.find(
                    item => String(item.id) === String(doctorId)
                );

                if (!found) {
                    setError('Không tìm thấy thông tin bác sĩ.');
                    setDoctor(null);
                } else {
                    setDoctor(found);
                }
            })
            .catch(err => {
                if (!cancelled) {
                    setError(
                        err.message || 'Không thể tải thông tin bác sĩ.'
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingDoctor(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [doctorId]);

    // Lấy lịch trống khi thay đổi ngày
    useEffect(() => {
        let cancelled = false;

        if (!doctor || !selectedDate) {
            setSlots([]);
            return;
        }

        setLoadingSlots(true);
        setSlots([]);
        setSelectedSlot(null);

        getPublicDoctorSlots(doctor.id, selectedDate)
            .then(data => {
                if (!cancelled) {
                    setSlots(Array.isArray(data) ? data : []);
                }
            })
            .catch(err => {
                if (!cancelled) {
                    setNotice(
                        err.message || 'Không tải được khung giờ.'
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingSlots(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [doctor, selectedDate]);


    // LẤY ĐÁNH GIÁ CÔNG KHAI CỦA BÁC SĨ
    useEffect(() => {
        let cancelled = false;

        setReviews([]);
        setReviewsError('');
        setLoadingReviews(true);

        getPublicDoctorReviews(doctorId)
            .then(data => {
                if (!cancelled) {
                    setReviews(
                        Array.isArray(data) ? data : []
                    );
                }
            })
            .catch(err => {
                if (!cancelled) {
                    setReviewsError(
                        err.message ||
                        'Không tải được đánh giá của bác sĩ.'
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingReviews(false);
                }
            });

        return () => {
            cancelled = true;
        };

    }, [doctorId]);


    function handleBooking() {
        if (!selectedSlot) {
            setNotice('Vui lòng chọn khung giờ khám.');
            return;
        }

        // Tạo đường dẫn đặt lịch kèm thông tin đã chọn
        const bookingUrl =
            `/booking?doctorId=${doctor.id}` +
            `&slotId=${selectedSlot.slotId}` +
            `&date=${selectedDate}`;

        const token = localStorage.getItem('lvtt_token');

        let user = null;

        try {
            user = JSON.parse(
                localStorage.getItem('lvtt_user') || 'null'
            );
        } catch {
            user = null;
        }

        // Chưa đăng nhập: chuyển sang đăng nhập
        // và giữ lại đường dẫn đặt lịch
        if (!token || !user) {
            navigate('/login', {
                state: {
                    from: bookingUrl
                }
            });
            return;
        }

        // Đã đăng nhập nhưng không phải bệnh nhân
        if (user.role !== 'PATIENT') {
            setNotice('Chỉ tài khoản bệnh nhân mới được đặt lịch.');
            return;
        }

        // Đã đăng nhập: chuyển thẳng đến trang đặt lịch
        navigate(bookingUrl);
    }


    if (loadingDoctor) {
        return (
            <div className="patient-catalog">
                <div className="patient-container catalog-state">
                    Đang tải thông tin bác sĩ...
                </div>
            </div>
        );
    }

    if (error || !doctor) {
        return (
            <div className="patient-catalog">
                <div className="patient-container catalog-state error">
                    {error || 'Không tìm thấy bác sĩ.'}

                    <p>
                        <Link to="/doctors">
                            Quay lại danh sách bác sĩ
                        </Link>
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="patient-catalog">

            <section className="catalog-hero">
                <div className="patient-container">
                    <span>DT01 CLINIC / CHI TIẾT BÁC SĨ</span>
                    <h1>Thông tin bác sĩ</h1>
                    <p>
                        Tìm hiểu chuyên môn và lựa chọn lịch khám phù hợp.
                    </p>
                </div>
            </section>

            <section className="catalog-section">

                <div className="patient-container">

                    <Link to="/doctors" className="catalog-back-link">
                        <span className="material-symbols-outlined">
                            arrow_back
                        </span>
                        Quay lại danh sách bác sĩ
                    </Link>

                    <div className="doctor-detail-layout">

                        {/* THÔNG TIN */}
                        <div className="doctor-detail-main">

                            <div className="doctor-detail-profile">

                                {doctor.photoUrl ? (
                                    <img
                                        src={resolveMediaUrl(doctor.photoUrl)}
                                        alt={doctor.name}
                                    />
                                ) : (
                                    <div className="catalog-doctor-placeholder detail-placeholder">
                                        {doctor.name?.charAt(0) || 'B'}
                                    </div>
                                )}

                                <div>
                                    <span className="catalog-tag">
                                        {doctor.specialtyName}
                                    </span>

                                    <h2>
                                        {doctor.degree
                                            ? `${doctor.degree} `
                                            : ''}
                                        {doctor.name}
                                    </h2>

                                    <p>
                                        {doctor.experienceYears ?? 0}
                                        {' năm kinh nghiệm'}
                                    </p>

                                    <div className="catalog-doctor-rating">
                                        <span className="material-symbols-outlined">
                                            star
                                        </span>

                                        {Number(doctor.reviewCount) > 0
                                            ? `${Number(doctor.averageRating || 0).toFixed(1)} (${doctor.reviewCount} đánh giá)`
                                            : 'Chưa có đánh giá'}
                                    </div>
                                </div>

                            </div>

                            <div className="doctor-detail-info">

                                <h3>Thông tin chuyên môn</h3>

                                <div className="detail-info-row">
                                    <span>Chuyên khoa</span>
                                    <strong>{doctor.specialtyName}</strong>
                                </div>

                                <div className="detail-info-row">
                                    <span>Học vị</span>
                                    <strong>{doctor.degree || 'Chưa cập nhật'}</strong>
                                </div>

                                <div className="detail-info-row">
                                    <span>Kinh nghiệm</span>
                                    <strong>
                                        {doctor.experienceYears ?? 0} năm
                                    </strong>
                                </div>

                                <div className="detail-info-row">
                                    <span>Giá khám</span>
                                    <strong className="detail-price">
                                        {formatCurrency(doctor.fee)}
                                    </strong>
                                </div>

                            </div>
                            
                            {/* GIỚI THIỆU BÁC SĨ DO ADMIN QUẢN LÝ */}
                            <section className="doctor-detail-introduction">

                                <div className="doctor-introduction-heading">

                                    <span className="material-symbols-outlined">
                                        medical_information
                                    </span>

                                    <h3>Giới thiệu về bác sĩ</h3>

                                </div>

                                {doctor.introduction?.trim() ? (

                                    <p className="doctor-introduction-content">
                                        {doctor.introduction}
                                    </p>

                                ) : (

                                    <p className="doctor-introduction-empty">
                                        Thông tin giới thiệu của bác sĩ đang được cập nhật.
                                    </p>

                                )}

                            </section>


                        </div>


                        {/* CHỌN LỊCH */}
                        <aside className="doctor-booking-panel">

                            <h2>Đặt lịch khám</h2>

                            <p>
                                Chọn ngày khám để xem khung giờ còn trống.
                            </p>

                            <label>
                                Ngày khám

                                <input
                                    type="date"
                                    min={getToday()}
                                    value={selectedDate}
                                    onChange={e =>
                                        setSelectedDate(e.target.value)
                                    }
                                />
                            </label>

                            <div className="booking-slots-title">
                                Khung giờ còn trống
                            </div>

                            {loadingSlots ? (

                                <div className="booking-slot-state">
                                    Đang tải khung giờ...
                                </div>

                            ) : slots.length > 0 ? (

                                <div className="booking-slot-grid">
                                    {slots.map(slot => (
                                        <button
                                            type="button"
                                            key={slot.slotId}
                                            className={
                                                selectedSlot?.slotId === slot.slotId
                                                    ? 'active'
                                                    : ''
                                            }
                                            onClick={() => {
                                                setSelectedSlot(slot);
                                                setNotice('');
                                            }}
                                        >
                                            {formatTime(slot.startTime)}
                                        </button>
                                    ))}
                                </div>

                            ) : (

                                <div className="booking-slot-state">
                                    Không còn khung giờ trống trong ngày này.
                                </div>

                            )}

                            {selectedSlot && (
                                <div className="selected-slot-info">
                                    <strong>Khung giờ đã chọn</strong>

                                    <span>
                                        {formatTime(selectedSlot.startTime)}
                                        {' - '}
                                        {formatTime(selectedSlot.endTime)}
                                    </span>
                                </div>
                            )}

                            {notice && (
                                <div className="catalog-notice">
                                    {notice}
                                </div>
                            )}

                            <button
                                type="button"
                                className="catalog-book-button"
                                disabled={!selectedSlot || loadingSlots}
                                onClick={handleBooking}
                            >
                                Tiếp tục đặt lịch
                                <span className="material-symbols-outlined">
                                    arrow_forward
                                </span>
                            </button>

                            <small className="booking-panel-note">
                                Việc chọn giờ trên trang này chưa giữ chỗ
                                hoặc tạo lịch hẹn.
                            </small>

                        </aside>

                    </div>

                    {/* ĐÁNH GIÁ CỦA BỆNH NHÂN */}

                    <section className="doctor-detail-reviews">

                        <div className="doctor-reviews-heading">

                            <div>
                                <span>ĐÁNH GIÁ TỪ BỆNH NHÂN</span>

                                <h2>Nhận xét về bác sĩ</h2>

                                <p>
                                    Đánh giá được gửi sau khi bệnh nhân hoàn thành lịch khám.
                                </p>
                            </div>

                            <div className="doctor-reviews-summary">

                                <strong>
                                    {Number(doctor.averageRating || 0).toFixed(1)}
                                </strong>

                                <div className="doctor-review-summary-stars">
                                    {Array.from({ length: 5 }, (_, index) => (
                                        <span
                                            key={index}
                                            className={`material-symbols-outlined ${index < Math.round(
                                                Number(doctor.averageRating || 0)
                                            ) ? 'active' : ''
                                                }`}
                                        >
                                            star
                                        </span>
                                    ))}
                                </div>

                                <small>
                                    {Number(doctor.reviewCount || 0)} đánh giá
                                </small>

                            </div>

                        </div>

                        {loadingReviews ? (

                            <div className="doctor-reviews-state">
                                Đang tải đánh giá...
                            </div>

                        ) : reviewsError ? (

                            <div className="doctor-reviews-state error">
                                {reviewsError}
                            </div>

                        ) : reviews.length > 0 ? (

                            <div className="doctor-review-list">

                                {reviews.map(review => (

                                    <article
                                        className="doctor-review-card"
                                        key={review.id}
                                    >

                                        <div className="doctor-review-card-top">

                                            <div className="doctor-review-avatar">
                                                <span className="material-symbols-outlined">
                                                    person
                                                </span>
                                            </div>

                                            <div className="doctor-review-author">

                                                <strong>
                                                    {review.reviewerName || 'Bệnh nhân DT01'}
                                                </strong>

                                                <small>
                                                    {formatReviewDate(review.createdAt)}
                                                </small>

                                            </div>

                                            <div className="doctor-review-stars">

                                                {Array.from(
                                                    { length: 5 },
                                                    (_, index) => (
                                                        <span
                                                            key={index}
                                                            className={`material-symbols-outlined ${index < Number(review.rating || 0)
                                                                ? 'active'
                                                                : ''
                                                                }`}
                                                        >
                                                            star
                                                        </span>
                                                    )
                                                )}

                                            </div>

                                        </div>

                                        <p className="doctor-review-content">
                                            {review.content?.trim() ||
                                                'Bệnh nhân không để lại nội dung nhận xét.'}
                                        </p>

                                    </article>

                                ))}

                            </div>

                        ) : (

                            <div className="doctor-reviews-state">

                                <span className="material-symbols-outlined">
                                    rate_review
                                </span>

                                <strong>Chưa có đánh giá</strong>

                                <p>
                                    Bác sĩ chưa có đánh giá công khai từ bệnh nhân.
                                </p>

                            </div>

                        )}

                    </section>


                </div>
            </section>

        </div>
    );
}
