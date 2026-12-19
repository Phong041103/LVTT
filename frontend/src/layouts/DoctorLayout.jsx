import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/apiClient';
import './DoctorLayout.css';

import {
    Link,
    NavLink,
    Navigate,
    Outlet,
    useLocation,
    useNavigate
} from 'react-router-dom';


const DOCTOR_MENU = [
    {
        to: '/doctor',
        label: 'Tổng quan',
        icon: '▦',
        end: true
    },
    {
        to: '/doctor/appointments',
        label: 'Lịch khám',
        icon: '▣'
    },
    {
        to: '/doctor/schedule',
        label: 'Lịch làm việc',
        icon: '▤'
    },
    {
        to: '/doctor/medical-records',
        label: 'Hồ sơ khám bệnh',
        icon: '✚'
    },
    {
        to: '/doctor/reviews',
        label: 'Đánh giá',
        icon: '☆'
    },
    {
        to: '/doctor/profile',
        label: 'Hồ sơ cá nhân',
        icon: '♙'
    }
];

// Lấy thông tin tài khoản đang đăng nhập
function readDoctorSession() {
    try {
        return JSON.parse(
            localStorage.getItem('lvtt_user') || 'null'
        );
    } catch {
        return null;
    }
}

// Tạo chữ viết tắt cho avatar
function getInitials(user) {
    const name =
        user?.fullName ||
        user?.name ||
        user?.email ||
        'Bác sĩ';

    const parts = String(name)
        .trim()
        .split(/[\s@._-]+/)
        .filter(Boolean);

    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`
            .toUpperCase();
    }

    return String(parts[0] || 'BS')
        .slice(0, 2)
        .toUpperCase();
}

// Lấy ngày hiện tại
function formatToday() {
    return new Intl.DateTimeFormat('vi-VN', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    }).format(new Date());
}

// ======================================
// LAYOUT CHÍNH CỦA BÁC SĨ
// ======================================

export function DoctorLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    const [mobileMenuOpen, setMobileMenuOpen] =
        useState(false);

    const token = localStorage.getItem('lvtt_token');
    const user = readDoctorSession();

    // Kiểm tra đăng nhập và vai trò
    if (!token || user?.role !== 'DOCTOR') {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    const initials = getInitials(user);

    // Đăng xuất
    function handleLogout() {
        localStorage.removeItem('lvtt_token');
        localStorage.removeItem('lvtt_user');

        navigate('/login', { replace: true });
    }

    return (
        <div className="doctor-shell">

            {/* Nền tối khi mở menu trên điện thoại */}
            {mobileMenuOpen && (
                <button
                    type="button"
                    className="doctor-sidebar-backdrop"
                    aria-label="Đóng menu"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`doctor-sidebar ${mobileMenuOpen ? 'is-open' : ''
                    }`}
            >

                {/* Logo */}
                <div className="doctor-brand">
                    <span className="doctor-brand-mark">
                        +
                    </span>

                    <span className="doctor-brand-text">
                        <strong>LVTT Clinic</strong>
                        <small>Cổng bác sĩ</small>
                    </span>
                </div>

                {/* Thông tin bác sĩ */}
                <div className="doctor-profile-mini">
                    <div className="doctor-avatar">
                        {initials}
                    </div>

                    <div className="doctor-profile-mini-text">
                        <strong>
                            {user.fullName ||
                                user.name ||
                                'Bác sĩ'}
                        </strong>

                        <span>
                            {user.email || 'Tài khoản bác sĩ'}
                        </span>
                    </div>
                </div>

                <div className="doctor-menu-caption">
                    KHÔNG GIAN LÀM VIỆC
                </div>

                {/* Menu chức năng */}
                <nav
                    className="doctor-navigation"
                    aria-label="Điều hướng bác sĩ"
                >
                    {DOCTOR_MENU.map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            onClick={() =>
                                setMobileMenuOpen(false)
                            }
                            className={({ isActive }) =>
                                `doctor-nav-link ${isActive ? 'active' : ''
                                }`
                            }
                        >
                            <span
                                className="doctor-nav-icon"
                                aria-hidden="true"
                            >
                                {item.icon}
                            </span>

                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Cuối sidebar */}
                <div className="doctor-sidebar-bottom">

                    <div className="doctor-sidebar-help">
                        <span className="doctor-help-icon">
                            ?
                        </span>

                        <div>
                            <strong>Cần hỗ trợ?</strong>
                            <small>
                                Liên hệ bộ phận quản trị
                            </small>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="doctor-logout-button"
                        onClick={handleLogout}
                    >
                        <span aria-hidden="true">↪</span>
                        Đăng xuất
                    </button>
                </div>
            </aside>

            {/* KHU VỰC NỘI DUNG */}
            <div className="doctor-main-area">

                {/* HEADER */}
                <header className="doctor-topbar">

                    <div className="doctor-topbar-left">

                        <button
                            type="button"
                            className="doctor-mobile-menu-button"
                            aria-label="Mở menu"
                            onClick={() =>
                                setMobileMenuOpen(true)
                            }
                        >
                            ☰
                        </button>

                        <div>
                            <strong>Cổng bác sĩ</strong>
                            <span>
                                Quản lý lịch khám và hồ sơ bệnh nhân
                            </span>
                        </div>
                    </div>

                    <div className="doctor-topbar-right">
                        <span className="doctor-role-badge">
                            BÁC SĨ
                        </span>

                        <div className="doctor-topbar-avatar">
                            {initials}
                        </div>
                    </div>
                </header>

                {/* Các trang con hiển thị ở đây */}
                <main className="doctor-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

function getTodayDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function getStatusLabel(status) {
    const labels = {
        pending: 'Chờ xử lý',
        confirmed: 'Đã xác nhận',
        rejected: 'Đã từ chối',
        cancelled: 'Đã hủy',
        completed: 'Đã hoàn thành'
    };

    return labels[String(status || '').toLowerCase()] || status;
}

function formatAppointmentTime(value) {
    return value ? String(value).slice(0, 5) : '--:--';
}
// Chuẩn hóa dữ liệu lịch khám nhận từ backend
function normalizeAppointment(item) {
    return {
        ...item,
        id: item.id ?? item.appointmentId,
        date: item.date ?? item.appointmentDate,
        start: item.start ?? item.startTime,
        end: item.end ?? item.endTime,
        phone: item.phone ?? item.patientPhone,
        patientName: item.patientName ?? item.name,
        status: String(item.status || '').toLowerCase()
    };
}

// Chuyển dữ liệu API thành mảng
function toArray(result) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.content)) return result.content;
    return [];
}

// ======================================
// TRANG TỔNG QUAN BÁC SĨ
// ======================================



export function DoctorDashboard() {
    const today = useMemo(() => getTodayDate(), []);

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Lấy toàn bộ lịch hẹn của bác sĩ
    useEffect(() => {
        let isMounted = true;

        async function loadAppointments() {
            setLoading(true);
            setError('');

            try {
                const result = await apiRequest(
                    '/api/doctor/appointments'
                );

                const data = toArray(result).map(normalizeAppointment);

                if (isMounted) {
                    setAppointments(data);
                }
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.message || 'Không thể tải dữ liệu lịch khám từ máy chủ.'
                    );
                    setAppointments([]);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadAppointments();

        return () => {
            isMounted = false;
        };
    }, []);

    // Chỉ lấy lịch khám trong ngày hôm nay
    const todayAppointments = appointments.filter(
        item => String(item.date || '').slice(0, 10) === today
    );

    // Thống kê
    const todayCount = todayAppointments.length;

    const pendingCount = todayAppointments.filter(
        item => item.status?.toLowerCase() === 'pending'
    ).length;

    const confirmedCount = todayAppointments.filter(
        item => item.status?.toLowerCase() === 'confirmed'
    ).length;

    const completedCount = todayAppointments.filter(
        item => item.status?.toLowerCase() === 'completed'
    ).length;

    const summaryCards = [
        {
            label: 'Lịch khám hôm nay',
            value: todayCount,
            detail: 'Tổng lịch được phân công trong ngày',
            icon: '▣',
            tone: 'blue'
        },
        {
            label: 'Chờ xác nhận',
            value: pendingCount,
            detail: 'Lịch hẹn cần bác sĩ xử lý',
            icon: '◷',
            tone: 'orange'
        },
        {
            label: 'Đã xác nhận',
            value: confirmedCount,
            detail: 'Lịch hẹn đã được xác nhận',
            icon: '✓',
            tone: 'green'
        },
        {
            label: 'Đã hoàn thành',
            value: completedCount,
            detail: 'Lượt khám đã hoàn tất',
            icon: '✚',
            tone: 'purple'
        }
    ];

    return (
        <div className="doctor-dashboard">

            {/* Tiêu đề */}
            <div className="doctor-page-heading">
                <div>
                    <h1>Tổng quan</h1>
                    <p>
                        Theo dõi hoạt động khám chữa bệnh của bạn
                    </p>
                </div>

                <div className="doctor-dashboard-heading-actions">
                    <div className="doctor-current-date">
                        {formatToday()}
                    </div>

                </div>
            </div>

            {/* Banner chào mừng */}
            <section className="doctor-welcome-card">
                <div className="doctor-welcome-copy">
                    <span className="doctor-welcome-eyebrow">
                        LVTT CLINIC · DOCTOR PORTAL
                    </span>

                    <h2>
                        Chào mừng bác sĩ quay trở lại!
                    </h2>

                    <p>
                        Quản lý lịch hẹn, theo dõi bệnh nhân
                        và cập nhật hồ sơ khám bệnh trong cùng
                        một không gian làm việc.
                    </p>

                    <Link
                        to="/doctor/appointments"
                        className="doctor-primary-link"
                    >
                        Xem lịch khám
                        <span aria-hidden="true">→</span>
                    </Link>
                </div>

                <div
                    className="doctor-welcome-symbol"
                    aria-hidden="true"
                >
                    <span>✚</span>
                </div>
            </section>

            {/* Thông báo lỗi */}
            {error && (
                <div className="doctor-appointment-message error">
                    {error}
                </div>
            )}

            {/* Các thẻ thống kê */}
            <section
                className="doctor-summary-grid"
                aria-label="Thống kê lịch khám"
            >
                {summaryCards.map(card => (
                    <article
                        className="doctor-summary-card"
                        key={card.label}
                    >
                        <div
                            className={`doctor-summary-icon ${card.tone}`}
                        >
                            {card.icon}
                        </div>

                        <div className="doctor-summary-content">
                            <span>{card.label}</span>

                            <strong>
                                {loading ? '...' : card.value}
                            </strong>

                            <small>{card.detail}</small>
                        </div>
                    </article>
                ))}
            </section>

            {/* Nội dung bên dưới */}
            <section className="doctor-dashboard-grid">

                {/* Lịch khám hôm nay */}
                <article className="doctor-panel doctor-today-panel">

                    <div className="doctor-panel-heading">
                        <div>
                            <h3>Lịch khám hôm nay</h3>
                            <p>
                                {todayCount} lịch hẹn trong ngày
                            </p>
                        </div>

                        <Link to="/doctor/appointments">
                            Xem tất cả
                        </Link>
                    </div>

                    {loading ? (
                        <div className="doctor-empty-state">
                            <strong>Đang tải lịch khám...</strong>
                        </div>
                    ) : todayAppointments.length === 0 ? (
                        <div className="doctor-empty-state">
                            <div className="doctor-empty-icon">
                                ▣
                            </div>

                            <strong>
                                Hôm nay chưa có lịch khám
                            </strong>

                            <p>
                                Các lịch hẹn được phân công trong ngày
                                sẽ hiển thị tại đây.
                            </p>
                        </div>
                    ) : (
                        <div className="doctor-dashboard-appointments">
                            {todayAppointments
                                .slice()
                                .sort((a, b) =>
                                    String(a.start || '').localeCompare(
                                        String(b.start || '')
                                    )
                                )
                                .map(item => (
                                    <div
                                        className="doctor-dashboard-appointment"
                                        key={item.id}
                                    >
                                        <div className="doctor-dashboard-appointment-time">
                                            <strong>
                                                {formatAppointmentTime(item.start)}
                                            </strong>
                                            <small>
                                                {formatAppointmentTime(item.end)}
                                            </small>
                                        </div>

                                        <div className="doctor-dashboard-appointment-info">
                                            <strong>
                                                {item.patientName || 'Chưa có tên'}
                                            </strong>

                                            <small>
                                                {item.phone || 'Chưa có số điện thoại'}
                                            </small>

                                            <small>
                                                {item.bookingCode}
                                            </small>
                                        </div>

                                        <span
                                            className={`doctor-appointment-status ${String(item.status || '').toLowerCase()
                                                }`}
                                        >
                                            {getStatusLabel(item.status)}
                                        </span>
                                    </div>
                                ))}
                        </div>
                    )}
                </article>

                {/* Truy cập nhanh */}
                <article className="doctor-panel doctor-quick-panel">

                    <div className="doctor-panel-heading">
                        <div>
                            <h3>Truy cập nhanh</h3>
                            <p>Các chức năng thường dùng</p>
                        </div>
                    </div>

                    <div className="doctor-quick-links">

                        <Link
                            to="/doctor/appointments"
                            className="doctor-quick-link"
                        >
                            <span className="doctor-quick-icon blue">
                                ▣
                            </span>

                            <span>
                                <strong>Lịch khám của tôi</strong>
                                <small>Xem và xử lý lịch hẹn</small>
                            </span>

                            <b>›</b>
                        </Link>

                        <Link
                            to="/doctor/schedule"
                            className="doctor-quick-link"
                        >
                            <span className="doctor-quick-icon orange">
                                ▤
                            </span>

                            <span>
                                <strong>Lịch làm việc</strong>
                                <small>Theo dõi ca làm và khung giờ</small>
                            </span>

                            <b>›</b>
                        </Link>

                        <Link
                            to="/doctor/medical-records"
                            className="doctor-quick-link"
                        >
                            <span className="doctor-quick-icon green">
                                ✚
                            </span>

                            <span>
                                <strong>Hồ sơ khám bệnh</strong>
                                <small>Ghi nhận kết quả khám</small>
                            </span>

                            <b>›</b>
                        </Link>

                        <Link
                            to="/doctor/reviews"
                            className="doctor-quick-link"
                        >
                            <span className="doctor-quick-icon purple">
                                ☆
                            </span>

                            <span>
                                <strong>Đánh giá bệnh nhân</strong>
                                <small>Xem phản hồi sau khám</small>
                            </span>

                            <b>›</b>
                        </Link>

                    </div>
                </article>
            </section>
        </div>
    );
}



// ======================================
// GIAO DIỆN TẠM CHO CÁC TRANG CON
// ======================================

export function DoctorModulePage({
    title,
    description,
    icon = '▣'
}) {
    return (
        <section className="doctor-module-page">

            <div className="doctor-page-heading">
                <div>
                    <h1>{title}</h1>
                    <p>{description}</p>
                </div>
            </div>

            <div className="doctor-panel doctor-module-placeholder">

                <div className="doctor-module-placeholder-icon">
                    {icon}
                </div>

                <h2>{title}</h2>

                <p>
                    Giao diện mục này đã được bố trí trong cổng
                    bác sĩ. Chức năng và dữ liệu sẽ được triển khai
                    ở bước tiếp theo.
                </p>

                <Link
                    to="/doctor"
                    className="doctor-secondary-link"
                >
                    ← Quay về tổng quan
                </Link>
            </div>
        </section>
    );
}