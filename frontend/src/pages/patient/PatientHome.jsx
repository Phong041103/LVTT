
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { resolveMediaUrl } from '../../api/apiClient';

import {
    getPublicSpecialties,
    getPublicDoctors,
    getPublicDoctorSlots
} from '../../api/publicApi';

import './PatientHome.css';

// ==========================================
// HƯỚNG DẪN ĐẶT LỊCH
// ==========================================

const steps = [
    {
        number: '01',
        icon: 'search',
        title: 'Tìm bác sĩ chuyên khoa',
        description: 'Chọn chuyên khoa và tìm bác sĩ phù hợp.'
    },
    {
        number: '02',
        icon: 'calendar_month',
        title: 'Chọn giờ và điền thông tin',
        description: 'Chọn ngày khám, khung giờ và hồ sơ bệnh nhân.'
    },
    {
        number: '03',
        icon: 'task_alt',
        title: 'Nhận phiếu xác nhận',
        description: 'Hoàn tất quy trình và theo dõi lịch hẹn.'
    }
];

// ==========================================
// CÁC HÀM HỖ TRỢ
// ==========================================

function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function formatTime(value) {
    return value ? String(value).slice(0, 5) : '--:--';
}

function formatCurrency(value) {
    if (value === null || value === undefined || value === '') {
        return 'Liên hệ';
    }

    const amount = Number(value);

    if (!Number.isFinite(amount)) {
        return 'Liên hệ';
    }

    return new Intl.NumberFormat('vi-VN').format(amount) + ' đ';
}

function getSpecialtyIcon(name = '') {
    const value = name.toLowerCase();

    if (value.includes('tim')) return 'cardiology';
    if (value.includes('nhi')) return 'child_care';
    if (value.includes('xương')) return 'orthopedics';
    if (value.includes('thần kinh')) return 'neurology';
    if (value.includes('sản')) return 'pregnant_woman';
    if (value.includes('tiêu hóa')) return 'gastroenterology';
    if (value.includes('da liễu')) return 'dermatology';
    if (value.includes('tai mũi họng')) return 'hearing';

    return 'medical_services';
}

// ==========================================
// PATIENT HOME
// ==========================================

export default function PatientHome() {

    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const keyword = searchParams.get('q') || '';

    // --------------------------------------
    // STATE
    // --------------------------------------

    const [specialties, setSpecialties] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [slotsByDoctor, setSlotsByDoctor] = useState({});

    const [selectedSpecialtyId, setSelectedSpecialtyId] = useState('');
    const [selectedDate, setSelectedDate] = useState(getToday);
    const [searchInput, setSearchInput] = useState(keyword);

    const [selectedSlots, setSelectedSlots] = useState({});

    const [loadingSpecialties, setLoadingSpecialties] = useState(true);
    const [loadingDoctors, setLoadingDoctors] = useState(true);
    const [loadingSlots, setLoadingSlots] = useState(false);

    const [specialtyError, setSpecialtyError] = useState('');
    const [doctorError, setDoctorError] = useState('');

    const [notice, setNotice] = useState('');


    // Chỉ hiển thị tối đa 6 bác sĩ trên trang chủ
    const visibleDoctors = useMemo(
        () => doctors.slice(0, 6),
        [doctors]
    );
    // Đồng bộ ô tìm kiếm khi URL thay đổi
    useEffect(() => {
        setSearchInput(keyword);
    }, [keyword]);

    // ======================================
    // 1. LẤY DANH SÁCH CHUYÊN KHOA
    // ======================================

    useEffect(() => {
        let cancelled = false;

        setLoadingSpecialties(true);
        setSpecialtyError('');

        getPublicSpecialties()
            .then(data => {
                if (!cancelled) {
                    setSpecialties(
                        Array.isArray(data) ? data : []
                    );
                }
            })
            .catch(err => {
                if (!cancelled) {
                    setSpecialtyError(
                        err.message || 'Không tải được danh sách chuyên khoa.'
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingSpecialties(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    // ======================================
    // 2. LẤY DANH SÁCH BÁC SĨ
    // ======================================

    useEffect(() => {
        let cancelled = false;

        setLoadingDoctors(true);
        setDoctorError('');
        setSlotsByDoctor({});
        setSelectedSlots({});

        getPublicDoctors({
            specialtyId: selectedSpecialtyId,
            keyword
        })
            .then(data => {
                if (!cancelled) {
                    setDoctors(
                        Array.isArray(data) ? data : []
                    );
                }
            })
            .catch(err => {
                if (!cancelled) {
                    setDoctors([]);

                    setDoctorError(
                        err.message || 'Không tải được danh sách bác sĩ.'
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingDoctors(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [selectedSpecialtyId, keyword]);

    // ======================================
    // 3. LẤY KHUNG GIỜ CÒN TRỐNG
    // ======================================

    useEffect(() => {
        let cancelled = false;

        if (!visibleDoctors.length || !selectedDate) {
            setSlotsByDoctor({});
            setSelectedSlots({});
            setLoadingSlots(false);
            return;
        }

        setSlotsByDoctor({});
        setSelectedSlots({});
        setLoadingSlots(true);

        Promise.all(
            visibleDoctors.map(async doctor => {
                try {
                    const data = await getPublicDoctorSlots(
                        doctor.id,
                        selectedDate
                    );

                    return [
                        doctor.id,
                        Array.isArray(data) ? data : []
                    ];

                } catch (err) {
                    console.error(
                        `Không tải được khung giờ bác sĩ ${doctor.id}:`,
                        err
                    );

                    return [doctor.id, []];
                }
            })
        )
            .then(results => {
                if (!cancelled) {
                    setSlotsByDoctor(
                        Object.fromEntries(results)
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
    }, [visibleDoctors, selectedDate]);

    // ======================================
    // 4. CÁC HÀM XỬ LÝ
    // ======================================

    function scrollTo(id) {
        document.getElementById(id)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    // Tìm kiếm bác sĩ theo tên, chuyên khoa hoặc học vị
    function handleSearch(event) {
        event.preventDefault();

        const params = new URLSearchParams(searchParams);
        const trimmedKeyword = searchInput.trim();

        if (trimmedKeyword) {
            params.set('q', trimmedKeyword);
        } else {
            params.delete('q');
        }

        setSearchParams(params);

        setNotice('');

        scrollTo('doctors');
    }

    // Chọn chuyên khoa
    function chooseSpecialty(specialtyId) {
        if (
            specialtyId === 'Tất cả' ||
            specialtyId === null ||
            specialtyId === undefined
        ) {
            setSelectedSpecialtyId('');
        } else {
            setSelectedSpecialtyId(String(specialtyId));
        }

        setNotice('');
        scrollTo('doctors');
    }

    // Chọn khung giờ
    function chooseTime(doctorId, slot) {
        setSelectedSlots(current => ({
            ...current,
            [doctorId]: slot
        }));
    }

    // Chọn bác sĩ và tiến hành đặt lịch
    function handleBooking(doctor) {
        const slot = selectedSlots[doctor.id];

        if (!slot) {
            setNotice('Vui lòng chọn khung giờ khám trước.');
            return;
        }

        const token = localStorage.getItem('lvtt_token');

        let user = null;

        try {
            user = JSON.parse(
                localStorage.getItem('lvtt_user') || 'null'
            );
        } catch {
            user = null;
        }

        // Chưa đăng nhập
        if (!token || !user) {
            const bookingUrl =
                `/booking?doctorId=${doctor.id}` +
                `&slotId=${slot.slotId}` +
                `&date=${selectedDate}`;

            navigate('/login', {
                state: {
                    from: bookingUrl
                }
            });
            return;
        }

        // Không phải bệnh nhân
        if (user.role !== 'PATIENT') {
            setNotice(
                'Chức năng đặt lịch chỉ dành cho tài khoản bệnh nhân.'
            );
            return;
        }

        // Hiện tại mới xác nhận lựa chọn.
        // Trang đặt lịch sẽ được xây dựng ở bước tiếp theo.
        navigate(
            `/booking?doctorId=${doctor.id}&slotId=${slot.slotId}&date=${selectedDate}`
        );
    }

    // ======================================
    // 5. GIAO DIỆN
    // ======================================

    return (
        <div className="patient-home">

            {/* ================================= */}
            {/* HERO */}
            {/* ================================= */}

            <section className="patient-hero" id="home">

                <div className="patient-container hero-container">

                    <div className="hero-heading">

                        <span className="hero-label">
                            <span className="material-symbols-outlined">
                                verified
                            </span>

                            CỔNG DỊCH VỤ Y TẾ TRỰC TUYẾN
                        </span>

                        <h1>
                            Đặt lịch khám bệnh trực tuyến —

                            <span>
                                Nhanh chóng, chủ động, tiết kiệm thời gian
                            </span>
                        </h1>

                        <p>
                            Tìm kiếm chuyên khoa, lựa chọn bác sĩ và chủ động
                            chọn khung giờ khám. Theo dõi lịch hẹn và thông tin
                            khám bệnh ngay trên tài khoản của bạn.
                        </p>

                    </div>

                    {/* ĐẶT LỊCH NHANH */}

                    <form
                        className="quick-booking"
                        id="quick-booking"
                        onSubmit={handleSearch}
                    >

                        <div className="quick-booking-title">

                            <div>
                                <small>ĐẶT LỊCH NHANH</small>

                                <h2>Tìm lịch khám phù hợp</h2>
                            </div>

                            <span className="material-symbols-outlined">
                                event_available
                            </span>

                        </div>

                        <label className="doctor-search-label">
                            Tìm kiếm bác sĩ

                            <div className="doctor-search-input">

                                <span className="material-symbols-outlined">
                                    search
                                </span>

                                <input
                                    type="search"
                                    value={searchInput}
                                    onChange={e => setSearchInput(e.target.value)}
                                    placeholder="Nhập tên bác sĩ, chuyên khoa hoặc học vị..."
                                    autoComplete="off"
                                />

                            </div>
                        </label>


                        <label>
                            Chuyên khoa

                            <select
                                value={selectedSpecialtyId}
                                onChange={e =>
                                    setSelectedSpecialtyId(e.target.value)
                                }
                            >
                                <option value="">
                                    Tất cả chuyên khoa
                                </option>

                                {specialties.map(item => (
                                    <option
                                        key={item.id}
                                        value={item.id}
                                    >
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Ngày khám dự kiến

                            <input
                                type="date"
                                min={getToday()}
                                value={selectedDate}
                                onChange={e =>
                                    setSelectedDate(e.target.value)
                                }
                            />
                        </label>

                        <button type="submit">
                            Tìm bác sĩ phù hợp

                            <span className="material-symbols-outlined">
                                arrow_forward
                            </span>
                        </button>

                        <small>
                            Chọn chuyên khoa và ngày khám để lọc danh sách bác sĩ.
                        </small>

                    </form>

                    {/* THỐNG KÊ */}

                    <div className="trust-metrics">

                        <div className="metric-card">
                            <span className="material-symbols-outlined">
                                schedule
                            </span>

                            <div>
                                <strong>24/7</strong>
                                <small>Chủ động tìm lịch khám</small>
                            </div>
                        </div>

                        <div className="metric-card">
                            <span className="material-symbols-outlined">
                                hourglass_top
                            </span>

                            <div>
                                <strong>15 phút</strong>
                                <small>Thời gian giữ chỗ thanh toán</small>
                            </div>
                        </div>

                        <div className="metric-card">
                            <span className="material-symbols-outlined">
                                event_busy
                            </span>

                            <div>
                                <strong>24 giờ</strong>
                                <small>Mốc đổi hoặc hủy lịch đúng hạn</small>
                            </div>
                        </div>

                        <div className="metric-card">
                            <span className="material-symbols-outlined">
                                folder_shared
                            </span>

                            <div>
                                <strong>Gia đình</strong>
                                <small>Quản lý hồ sơ khám</small>
                            </div>
                        </div>

                    </div>

                </div>
            </section>

            {/* ================================= */}
            {/* CHUYÊN KHOA */}
            {/* ================================= */}

            <section
                className="section specialties"
                id="specialties"
            >

                <div className="patient-container">

                    <div className="section-heading">

                        <div>
                            <small>DANH MỤC KHÁM CHỮA BỆNH</small>

                            <h2>Chuyên khoa nổi bật</h2>
                        </div>

                        <button
                            type="button"
                            onClick={() => chooseSpecialty('Tất cả')}
                        >
                            Xem tất cả chuyên khoa →
                        </button>

                    </div>

                    {loadingSpecialties ? (

                        <p className="empty-doctors">
                            Đang tải danh sách chuyên khoa...
                        </p>

                    ) : specialtyError ? (

                        <p className="empty-doctors">
                            {specialtyError}
                        </p>

                    ) : specialties.length === 0 ? (

                        <p className="empty-doctors">
                            Chưa có chuyên khoa nào.
                        </p>

                    ) : (

                        <div className="specialty-grid">

                            {specialties.map(item => (
                                <button
                                    type="button"
                                    className="specialty-card"
                                    key={item.id}
                                    onClick={() => {
                                        chooseSpecialty(item.id);
                                    }}
                                >

                                    <span className="material-symbols-outlined">
                                        {getSpecialtyIcon(item.name)}
                                    </span>

                                    <strong>{item.name}</strong>

                                    <small>
                                        {item.doctorCount ?? 0} bác sĩ
                                    </small>

                                </button>
                            ))}

                        </div>
                    )}

                </div>
            </section>

            {/* ================================= */}
            {/* BÁC SĨ */}
            {/* ================================= */}

            <section
                className="section doctors-section"
                id="doctors"
            >

                <div className="patient-container">

                    <div className="section-heading doctor-heading">

                        <div>

                            <small>ĐỘI NGŨ CHUYÊN MÔN</small>

                            <h2>
                                Bác sĩ tiêu biểu & lịch khám gần nhất
                            </h2>

                            <p>
                                Xem thông tin bác sĩ, giá khám và các
                                khung giờ còn trống theo ngày.
                            </p>

                        </div>

                        <div className="doctor-filter">

                            <button
                                type="button"
                                className={
                                    !selectedSpecialtyId ? 'active' : ''
                                }
                                onClick={() => chooseSpecialty('Tất cả')}
                            >
                                Tất cả khoa
                            </button>

                            {specialties.slice(0, 3).map(item => (
                                <button
                                    type="button"
                                    key={item.id}
                                    className={
                                        String(item.id) === selectedSpecialtyId
                                            ? 'active'
                                            : ''
                                    }
                                    onClick={() =>
                                        chooseSpecialty(item.id)
                                    }
                                >
                                    {item.name}
                                </button>
                            ))}

                        </div>

                    </div>

                    {/* THÔNG BÁO */}

                    {notice && (
                        <div
                            className="home-notice"
                            role="status"
                        >
                            <span className="material-symbols-outlined">
                                info
                            </span>

                            {notice}
                        </div>
                    )}

                    {/* DANH SÁCH BÁC SĨ */}

                    {loadingDoctors ? (

                        <p className="empty-doctors">
                            Đang tải danh sách bác sĩ...
                        </p>

                    ) : doctorError ? (

                        <p className="empty-doctors">
                            {doctorError}
                        </p>

                    ) : visibleDoctors.length === 0 ? (

                        <p className="empty-doctors">
                            Không tìm thấy bác sĩ phù hợp.
                        </p>

                    ) : (

                        <div className="doctor-grid">

                            {visibleDoctors.map(doctor => {

                                const slots =
                                    slotsByDoctor[doctor.id] || [];

                                const selected =
                                    selectedSlots[doctor.id];

                                return (

                                    <article
                                        className="doctor-card"
                                        key={doctor.id}
                                    >


                                        {/* THÔNG TIN BÁC SĨ */}    

                                        <Link
                                            to={`/doctors/${doctor.id}`}
                                            className="doctor-profile doctor-profile-link"
                                            aria-label={`Xem chi tiết bác sĩ ${doctor.name || ''}`}
                                        >

                                            {doctor.photoUrl ? (

                                                <img
                                                    className="doctor-photo"
                                                    src={resolveMediaUrl(doctor.photoUrl)}
                                                    alt={doctor.name || 'Bác sĩ'}
                                                />

                                            ) : (

                                                <div className="doctor-photo doctor-photo-fallback">
                                                    {doctor.name?.charAt(0) || 'B'}
                                                </div>

                                            )}

                                            <div className="doctor-info">

                                                <span className="doctor-specialty">
                                                    {doctor.specialtyName || 'Chuyên khoa'}
                                                </span>

                                                <h3>
                                                    {doctor.degree
                                                        ? `${doctor.degree} `
                                                        : ''
                                                    }

                                                    {doctor.name || 'Bác sĩ'}
                                                </h3>

                                                <p>
                                                    {doctor.experienceYears ?? 0}
                                                    {' năm kinh nghiệm'}
                                                </p>

                                                <div className="doctor-rating">

                                                    <span className="material-symbols-outlined">
                                                        star
                                                    </span>

                                                    {Number(doctor.reviewCount) > 0
                                                        ? `${Number(doctor.averageRating || 0).toFixed(1)} (${doctor.reviewCount} đánh giá)`
                                                        : 'Chưa có đánh giá'
                                                    }

                                                </div>

                                                <span className="doctor-detail-hint">
                                                    Xem chi tiết bác sĩ
                                                    <span className="material-symbols-outlined">
                                                        arrow_forward
                                                    </span>
                                                </span>

                                            </div>

                                        </Link>


                                        {/* GIÁ KHÁM */}

                                        <div className="doctor-price">

                                            <span>Giá khám:</span>

                                            <strong>
                                                {formatCurrency(doctor.fee)}
                                            </strong>

                                        </div>

                                        {/* KHUNG GIỜ */}

                                        <div className="doctor-times">

                                            <div className="times-heading">

                                                <strong>
                                                    <span className="material-symbols-outlined">
                                                        schedule
                                                    </span>

                                                    Khung giờ còn trống
                                                </strong>

                                                <small>
                                                    {selectedDate
                                                        .split('-')
                                                        .reverse()
                                                        .join('/')
                                                    }
                                                </small>

                                            </div>

                                            {loadingSlots ? (

                                                <p className="no-slots">
                                                    Đang tải khung giờ...
                                                </p>

                                            ) : slots.length > 0 ? (

                                                <div className="times-grid">

                                                    {slots.slice(0, 16).map(slot => (
                                                        <button
                                                            type="button"
                                                            key={slot.slotId}
                                                            className={
                                                                selected?.slotId === slot.slotId
                                                                    ? 'selected'
                                                                    : ''
                                                            }
                                                            onClick={() =>
                                                                chooseTime(doctor.id, slot)
                                                            }
                                                        >
                                                            {formatTime(slot.startTime)}
                                                        </button>
                                                    ))}

                                                </div>

                                            ) : (

                                                <p className="no-slots">
                                                    Không còn khung giờ trống trong ngày này.
                                                </p>

                                            )}

                                        </div>

                                        {/* NÚT ĐẶT HẸN */}

                                        <button
                                            type="button"
                                            className="doctor-action"
                                            disabled={!selected || loadingSlots}
                                            onClick={() => handleBooking(doctor)}
                                        >
                                            Đặt hẹn với bác sĩ

                                            <span className="material-symbols-outlined">
                                                calendar_add_on
                                            </span>
                                        </button>

                                    </article>

                                );
                            })}

                        </div>
                    )}

                </div>
            </section>

            {/* ================================= */}
            {/* QUY TRÌNH ĐẶT LỊCH */}
            {/* ================================= */}

            <section
                className="section guide-section"
                id="guide"
            >

                <div className="patient-container">

                    <div className="section-heading centered">

                        <div>
                            <small>TRẢI NGHIỆM LIỀN MẠCH</small>

                            <h2>
                                Quy trình 3 bước đặt lịch đơn giản
                            </h2>

                            <p>
                                Chủ động sắp xếp lịch khám và theo dõi
                                thông tin ngay trên website.
                            </p>
                        </div>

                    </div>

                    <div className="steps-grid">

                        {steps.map(step => (

                            <article
                                className="step-card"
                                key={step.number}
                            >

                                <div className="step-top">

                                    <strong>{step.number}</strong>

                                    <span className="material-symbols-outlined">
                                        {step.icon}
                                    </span>

                                </div>

                                <h3>{step.title}</h3>

                                <p>{step.description}</p>

                            </article>

                        ))}

                    </div>

                </div>
            </section>

            {/* ================================= */}
            {/* TIỆN ÍCH BỆNH NHÂN */}
            {/* ================================= */}

            <section
                className="section services-section"
                id="patient-services"
            >

                <div className="patient-container services-grid">

                    <article className="service-card">

                        <span className="material-symbols-outlined">
                            clinical_notes
                        </span>

                        <div>
                            <strong>Chuẩn bị trước khi đi khám</strong>

                            <p>
                                Mang theo giấy tờ tùy thân, thông tin bảo hiểm
                                và các kết quả khám trước đây nếu có.
                            </p>
                        </div>

                    </article>

                    <article className="service-card">

                        <span className="material-symbols-outlined">
                            edit_calendar
                        </span>

                        <div>
                            <strong>Đổi lịch hoặc hủy hẹn</strong>

                            <p>
                                Quy tắc dự án: thực hiện đổi hoặc hủy
                                trước giờ khám ít nhất 24 giờ.
                            </p>
                        </div>

                    </article>

                    <article className="service-card">

                        <span className="material-symbols-outlined">
                            folder_open
                        </span>

                        <div>
                            <strong>Hồ sơ và kết quả khám</strong>

                            <p>
                                Theo dõi lịch hẹn, hồ sơ bệnh án
                                và đơn thuốc trên tài khoản bệnh nhân.
                            </p>
                        </div>

                    </article>

                </div>
            </section>

        </div>
    );
}
